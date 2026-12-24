## Memory and performance {#memory-and-performance}

The memory requirements of Files depend on the operation being performed. A whole-file read retains the contents in a container, whereas `File::read_some()` transfers bytes into memory supplied by the caller. Directory iteration returns one entry at a time. These differences matter when the size of the input is not known in advance or when several operations run in the same process.

Files performs synchronous I/O. The amount of time spent inside an operation depends on the operating system, filesystem, storage device and concurrent activity. A small buffer limits the space needed for that buffer; it does not establish an upper bound on the time required to fill it.

### Whole-file reads {#memory-and-performance--whole-file-reads}

`read_all()` returns a `std::vector<std::byte>` containing the file contents. The current implementation allocates a temporary 64 KiB buffer and appends the data to the vector as it is read. The vector may allocate additional capacity as it grows. Its capacity, the temporary buffer and the allocations involved in constructing the result all contribute to the memory cost of the operation.

`ReadLimit` bounds the amount of content that the caller accepts. It does not bound the vector's capacity, the total number of bytes requested from the operating system, or the process's memory consumption. The implementation checks the limit after each successful read and before appending the received bytes. Even a read with a limit of zero allocates the temporary buffer after opening the file.

Do not choose a read limit solely from the amount of physical memory available on the machine. Other allocations, concurrent reads and container growth must be taken into account. `ReadLimit::maximum()` removes the practical content bound without changing the allocation strategy.

#### Reading text {#memory-and-performance--reading-text}

`read_utf8()` first obtains the bytes through `read_all()`, then constructs a `std::string` and validates its encoding. During string construction and validation, both the vector and the string are alive. For a large text file, the memory occupied by the two representations can approach or exceed twice the size of the contents when container capacity and other allocations are included.

UTF-8 validation also requires examining the input. An invalid sequence near the end of a large file may be detected only after most of the validation work has been performed. A read limit is checked before text validation; exceeding it returns a size-limit error without producing a string.

For small configuration files, reading and validating the entire file is often convenient. When processing large text files incrementally, use a streaming decoder that retains its state between chunks. A UTF-8 sequence may cross a buffer boundary. Files does not currently expose an incremental UTF-8 decoder.

See [Reading files](/docs/domains/files/#reading-files) for the read contracts and error behavior.

### Working with reusable buffers {#memory-and-performance--working-with-reusable-buffers}

An open `File` accepts a `std::span<std::byte>` for reading and a `std::span<const std::byte>` for writing. A span describes existing memory; constructing a span does not allocate storage for its elements. On the successful transfer path, the current native providers pass the supplied memory to their underlying read or write operation without allocating a second transfer buffer in Files.

The buffer may be an array, a vector allocated once, or memory obtained from an application-managed pool. A large automatic array consumes stack space, which can be significant on threads with small stacks. A buffer allocated on the heap has different lifetime and allocation costs. Neither approach makes the rest of the operation allocation-free: opening a file, constructing a path and reporting failures can involve allocations.

The number of bytes returned by `read_some()` or `write_some()` can be smaller than the size of the span. Reuse the buffer and advance through the received or remaining bytes rather than assuming that a single call completes the transfer. See [Streaming I/O](/docs/domains/files/#streaming-io) for complete transfer loops.

A larger buffer can reduce the number of calls into the operating system for sequential I/O. A smaller buffer reduces memory retained per operation and may be preferable when many files are processed simultaneously. There is no universally optimal buffer size. The access pattern, native transfer limits, filesystem caching and processing performed on the data all affect the result.

The Windows provider limits each CRT transfer request to the range of an `unsigned int`; native restrictions may impose smaller limits. The POSIX provider passes the span size to `read()` or `write()`. Very large individual requests should not be assumed to behave identically across platforms. Use manageable chunks and account for partial transfers on either provider.

### Comparing read strategies {#memory-and-performance--comparing-read-strategies}

| Operation | Storage retained by the call | Additional work |
| --- | --- | --- |
| `read_all()` | A vector containing the accepted bytes, plus temporary buffer and capacity overhead | Reads until EOF and checks `ReadLimit`. |
| `read_utf8()` | The binary vector and a separate string can be live together | Validates every accepted byte as UTF-8. |
| Repeated `read_some()` | The caller's reusable buffer | The caller handles partial reads, EOF, limits and any processing. |

This comparison describes allocation behavior, not measured speed. No benchmark number is a Files performance guarantee. To measure a workload, run each approach in a separate process with representative input and the intended filesystem, compiler and cache conditions. Include UTF-8 validation when comparing text reads with byte reads.

### Writing and copying {#memory-and-performance--writing-and-copying}

`write_all()` writes from the caller's span and advances through it until all bytes have been transferred or an error occurs. It does not create a second container holding the entire input. The caller still needs to account for the memory occupied by the input itself. `write_utf8()` validates its input before invoking the binary write operation; it does not transcode the contents into a different encoding.

Both native implementations of `copy_file()` allocate a 64 KiB transfer buffer and open the source and a staging file concurrently. The current implementation transfers the bytes through that buffer rather than requesting a native filesystem clone or preserving sparse extents. A copy of a sparse file may therefore occupy considerably more storage than its source.

The bounded transfer buffer does not establish a bound on total process memory or storage consumption. Staging requires additional space until the copy is published. See [Copying and renaming](/docs/domains/files/#copying-and-renaming) for failure and preservation behavior.

High-level write and copy operations do not explicitly flush the contents to durable storage. Timing a successful `write_all()` or `copy_file()` is not equivalent to timing a write followed by native storage synchronization. Applications should measure the complete update sequence required by their durability policy. See [Writing files](/docs/domains/files/#writing-files).

### Directory traversal and native resources {#memory-and-performance--directory-traversal-and-native-resources}

`DirectoryIterator` returns entries individually instead of constructing a collection containing every entry. The iterator owns native traversal state and stores a base path. Each returned entry contains its own path representation. The cost of constructing that representation depends on the lengths of the base path and the entry name.

On POSIX, iteration uses `readdir()` and the entry's native type hint. On Windows, the provider uses `std::filesystem::directory_iterator` and performs entry status inspection. Native buffering, metadata queries and path conversion can introduce different costs on the two providers. No common allocation count or traversal rate is guaranteed.

Retaining entries in an application container, sorting all names or querying metadata for every entry adds memory use and work beyond the iterator itself. When processing large directories, consume and release entries as they are obtained if the application does not need a complete listing.

Open files and directory iterators also consume resources other than memory. On POSIX, a process can exhaust its available file descriptors even when substantial heap memory remains. The number of concurrently open resources should be limited according to the deployment, and applications should release them when their work is complete.

Recursive removal has a different resource model from non-recursive iteration. The POSIX implementation descends recursively while retaining directory resources on its active recursion path. It enforces an internal depth limit of 256 but does not expose a configurable entry count or descriptor budget. Deep hierarchies may exhaust native resources or the call stack before that limit. See [Removing files and directories](/docs/domains/files/#removing).

### Allocation failures {#memory-and-performance--allocation-failures}

Standard's allocation policy distinguishes process heap exhaustion from recoverable operational errors. An allocation that fails with `std::bad_alloc` inside `detail::allocation_or_terminate()` terminates the process rather than returning a Files error. This applies to whole-file read buffers and growth, UTF-8 string construction and copy transfer-buffer allocation.

Not every native operation or library allocation is necessarily covered by the same wrapper. Files does not promise that arbitrary resource failures are converted into a `Result`, nor does it provide a general mechanism to recover from memory exhaustion. A content limit helps prevent unwanted data accumulation but does not reserve memory or guarantee that allocations below that limit will succeed.

`errors::resource_exhausted` describes operational failures mapped to that identity, such as descriptor exhaustion on POSIX. It must not be interpreted as a recoverable heap-exhaustion notification. See [Error handling](/docs/domains/files/#error-handling).

### Cost model {#memory-and-performance--cost-model}

The following table describes the successful processing of a finite, unchanged regular file with N bytes of content, a caller-provided buffer of B bytes, and a directory containing E entries. It describes the amount of data processed and retained, not an upper bound on native I/O latency. Path storage, native resources and runtime overhead are additional costs.

| Operation | Work proportional to | Content storage |
| --- | --- | --- |
| `read_all()` | N, including amortized vector growth | O(N), plus a temporary 64 KiB buffer |
| `read_utf8()` | N, including copying and UTF-8 validation | O(N), with both vector and string temporarily retained |
| Incremental read or write | N across the transfer loop | O(B), if the application does not retain the chunks |
| `write_all()` | N | Existing caller-provided content; no full-size internal copy |
| `write_utf8()` | N, including validation | Existing caller-provided text; no full-size internal copy |
| `copy_file()` | N | 64 KiB transfer buffer in the current providers |
| `DirectoryIterator` traversal | E entries, including path construction and native enumeration costs | One returned entry at a time, if the caller discards previous entries |

These costs are not hard resource budgets. For example, reading a changing file need not observe a fixed N, and a changing directory need not yield a fixed E. Native calls can block, and Files provides no cancellation or deadline for them.

For a memory-constrained deployment, choose the operation according to the data that must remain available after each call. If the input can be processed incrementally, keep a reusable buffer and impose a total work limit separately. Bound the number of simultaneous operations and open resources as well as the size of individual buffers. A whole-file read can still be the simpler choice when its maximum input size and allocation cost are acceptable.

See [Platform support](/docs/domains/files/#platform-support) for target-specific restrictions and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) for the distinction between supported behavior and resource guarantees.

### Source code {#memory-and-performance--source-code}

- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implements whole-file reads, writes and text validation.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement native transfers and copying.

### Related documentation {#memory-and-performance--related-documentation}

- [Reading files](/docs/domains/files/#reading-files) defines whole-file read limits.
- [Streaming I/O](/docs/domains/files/#streaming-io) demonstrates reusable buffers.
