# Streaming I/O

Use `File::read_some()` and `File::write_some()` when the contents of a file can be processed in pieces. Unlike `read_all()` and `read_utf8()`, these operations do not accumulate the entire file in a container. The application supplies the memory for each transfer and decides what to do with the bytes before reusing that memory.

Streaming in Files is synchronous. A call may block until the underlying operating system completes the operation. There is no asynchronous stream object, background worker, cancellation token or deadline associated with a `File`.

```cpp
#include <vix/files/Files.hpp>
```

The two transfer operations are members of `vix::files::File`:

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(
    std::span<std::byte> buffer);

[[nodiscard]] vix::Result<std::size_t> write_some(
    std::span<const std::byte> buffer);
```

Both return the number of bytes actually transferred, not the number requested. The file must be open with the appropriate access mode. Calling either operation on a closed or moved-from file, or with an incompatible access mode, terminates the process.

## Reading into a reusable buffer

A read starts at the current file position. On success, the position advances by the number of bytes read, and only that portion of the buffer contains newly received data. A successful read of fewer bytes than requested is not an error and does not, by itself, establish that the end of the file has been reached.

For example, the following program counts newline bytes in `input.txt` without retaining its contents. It uses a 16 KiB buffer regardless of the size of the file.

```cpp
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <cstdint>
#include <iostream>
#include <limits>
#include <span>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("input.txt");
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        std::cerr << opened.error().message() << '\n';
        return 1;
    }

    auto file = opened.take();
    std::array<std::byte, 16 * 1024> buffer{};
    std::uint64_t newlines = 0;

    for (;;)
    {
        auto received = file.read_some(buffer);
        if (!received)
        {
            std::cerr << received.error().message() << '\n';
            return 1;
        }

        const auto count = received.value();
        if (count == 0)
            break;

        for (auto byte : std::span{buffer}.first(count))
        {
            if (byte == std::byte{0x0a})
            {
                if (newlines == std::numeric_limits<std::uint64_t>::max())
                {
                    std::cerr << "Newline count overflow\n";
                    return 1;
                }
                ++newlines;
            }
        }
    }

    auto closed = file.close();
    if (!closed)
    {
        std::cerr << closed.error().message() << '\n';
        return 1;
    }

    std::cout << "Newline bytes: " << newlines << '\n';
}
```

Save the program as `main.cpp` and build it with the source-based configuration in [Getting started](/docs/domains/files/getting-started/). In a fresh working directory, create the input file:

```sh
printf 'first\nsecond\nthird' > input.txt
```

The program prints:

```text
Newline bytes: 2
```

The last line has no terminating newline. The program counts newline bytes, not logical lines or Unicode characters. The same loop can be used to feed a parser or checksum algorithm instead of counting bytes.

A span does not own the memory it describes. The buffer must remain valid for the duration of each call. If a parser retains a view into the buffer, that view must not be used after the corresponding bytes have been overwritten by a later read. Copy any data that needs to survive buffer reuse, or arrange for the parser to consume it before the next read.

## End of file and short reads

With a non-empty buffer, a successful result of zero indicates that the read reached the end of the file at that time. An empty buffer also returns zero, without performing a native read, so it cannot be used to test for EOF.

| Result | Meaning |
| --- | --- |
| Success, count equal to buffer size | The entire buffer was filled. EOF is not yet established. |
| Success, positive count smaller than buffer size | Some bytes were received. Continue reading if more are needed. |
| Success, zero with a non-empty buffer | EOF was observed. |
| Success, zero with an empty buffer | No bytes were requested. |
| Failure | The operation reported an error. |

For a file containing an exact multiple of the buffer size, the next read is necessary to observe EOF. A file can also grow after EOF has been observed; Files does not maintain a permanent end-of-stream state. A read loop is not a snapshot of a concurrently modified file.

## Completing a partial write

`write_some()` attempts to transfer the supplied bytes at the current file position, except in append mode, where writes are directed to the end of the file. The caller must advance through the buffer using the returned count, not the requested count. Retrying with the original span would write the already transferred bytes again.

The following helper writes a complete span to an already open file. It does not open, flush or close the file; ownership remains with the caller.

```cpp
#include <vix/files/Files.hpp>

#include <span>
#include <utility>

vix::Result<void> write_chunk(
    vix::files::File& file,
    std::span<const std::byte> remaining)
{
    while (!remaining.empty())
    {
        auto written = file.write_some(remaining);
        if (!written)
            return std::move(written).error();

        remaining = remaining.subspan(written.value());
    }

    return vix::Result<void>::success();
}
```

The current providers return an error rather than a successful zero count when a non-empty write makes no progress. An empty write succeeds with zero, so the loop stops before issuing one. The helper propagates the original error identity and diagnostic information without attempting to restart the entire operation.

## Transferring between two files

A file-to-file transfer needs two loops: the outer loop reads a chunk, and the inner loop completes the write of that chunk before the buffer is reused. The following example uses the public `File` interface rather than `copy_file()` to illustrate this pattern. It creates a new destination and refuses to overwrite an existing entry.

```cpp
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <iostream>
#include <span>

int main()
{
    using namespace vix::files;

    auto source = Path::from_utf8("input.bin");
    auto destination = Path::from_utf8("output.bin");
    if (!source || !destination)
    {
        std::cerr << "Invalid file path\n";
        return 1;
    }

    auto input_result = open(source.value(),
                             OpenOptions::existing(FileAccess::read));
    if (!input_result)
    {
        std::cerr << input_result.error().message() << '\n';
        return 1;
    }
    auto input = input_result.take();

    auto output_result = open(destination.value(),
                              OpenOptions::create_new(FileAccess::write));
    if (!output_result)
    {
        std::cerr << output_result.error().message() << '\n';
        return 1;
    }
    auto output = output_result.take();

    std::array<std::byte, 64 * 1024> buffer{};

    for (;;)
    {
        auto received = input.read_some(buffer);
        if (!received)
        {
            std::cerr << received.error().message() << '\n';
            return 1;
        }

        if (received.value() == 0)
            break;

        std::span<const std::byte> remaining =
            std::span{buffer}.first(received.value());

        while (!remaining.empty())
        {
            auto written = output.write_some(remaining);
            if (!written)
            {
                std::cerr << written.error().message() << '\n';
                return 1;
            }
            remaining = remaining.subspan(written.value());
        }
    }

    auto input_closed = input.close();
    auto output_closed = output.close();
    if (!input_closed)
        std::cerr << input_closed.error().message() << '\n';
    if (!output_closed)
        std::cerr << output_closed.error().message() << '\n';
    if (!input_closed || !output_closed)
        return 1;

    std::cout << "Transfer complete\n";
}
```

Run this program in a directory reserved for the example with an existing `input.bin` and no `output.bin`. On Linux, the following commands create a small binary input and compare the output after running the compiled program:

```sh
printf '\101\000\377\102' > input.bin
# Run the compiled example from this directory.
cmp input.bin output.bin
```

A successful `cmp` produces no output. The same program works with an empty input: the newly created output is empty. It also handles files larger than its buffer, including a final chunk smaller than 64 KiB.

If a transfer fails after the destination has been created, the example leaves the destination in place. Its contents may be incomplete. It does not remove a path on failure, restore previous contents, preserve source metadata or synchronize the destination to durable storage. The successful message is printed only after both explicit close operations succeed. On earlier errors, RAII releases the resources, but destructor-based cleanup cannot report secondary close failures.

This is a byte-transfer example for files controlled by the application. It is not a transactional copy algorithm or a mechanism for accessing untrusted paths. See [Copying and renaming](/docs/domains/files/copying-and-renaming/) for the separate `copy_file()` contract and its known limitations.

## Processing data across buffer boundaries

Chunk boundaries are determined by the number of bytes returned by each read, not by the format of the file. A UTF-8 sequence, a line of text or a binary record may begin in one chunk and end in the next. Do not validate each chunk as an independent UTF-8 string unless the application has already established valid boundaries.

A streaming decoder needs to retain incomplete sequences between reads and check its final state at EOF. Similarly, a record parser must retain enough state to recognize records split between chunks. Files provides byte transfers; it does not provide an incremental UTF-8 decoder or a record-oriented stream interface. `read_utf8()` validates the entire accumulated content instead.

## Memory, limits and blocking behavior

For a transfer of N bytes using a B-byte reusable buffer, the buffer storage is O(B) rather than O(N). The examples keep their own processing state small as well. This describes the memory used by the transfer algorithm, not a strict bound on process memory, native filesystem buffers, diagnostic allocations or storage used by a downstream parser.

A fixed buffer size is not a total input limit. Unlike `read_all()` and `read_utf8()`, `read_some()` does not take a `ReadLimit`. An application that must stop after a bounded amount of work must track cumulative progress and enforce its own policy. When maintaining byte totals, check for overflow before adding the returned count. Reaching a byte budget is not evidence of EOF unless the application has also established that no further data is available.

Buffer size affects the number of native calls and the amount of memory reserved by the application. The 16 KiB and 64 KiB sizes in these examples are choices, not required sizes or universally optimal values. In particular, a large automatic buffer consumes stack space. Choose a buffer that fits the available memory and measure representative workloads if transfer performance matters.

On POSIX the current provider calls `read()` and `write()` directly. On Windows it uses the C runtime's `_read()` and `_write()`, limiting each requested count to `UINT_MAX`. This implementation detail is not a guarantee that transfers of that size are accepted by the runtime. Use reasonably sized chunks rather than relying on the maximum representable span size.

There is no maximum blocking time for these operations. A buffer size controls how much data is requested, not how long the filesystem will take to respond. Files does not expose readiness notifications or a way to cancel an in-progress native call. In a concurrent application, coordinate the use of each `File` and schedule potentially blocking work appropriately; sharing an object does not make its operations synchronized.

## Transfer failures and completion

Check the `Result` before using its byte count. On POSIX, the current provider maps `EINTR` to `errors::interrupted` instead of automatically retrying. Applications that decide to retry an interrupted transfer must distinguish that operation from a complete workflow that may already have modified its destination. Other native errors may be mapped to more specific Files identities rather than `read_failed` or `write_failed`.

A failure does not roll back earlier successful transfers. If recovery depends on knowing how much was written, the application must retain its own progress information; `write_some()` does not provide a cumulative transfer report. A successful sequence of writes also does not imply durability. Call `flush()` explicitly when native synchronization is required, check its result, and then check `close()`. Even that sequence is not a complete crash-recovery protocol.

See [Reading files](/docs/domains/files/reading-files/) and [Writing files](/docs/domains/files/writing-files/) for whole-file operations, [File positioning](/docs/domains/files/file-positioning/) for changes to the current offset, and [Memory and performance](/docs/domains/files/memory-and-performance/) for the resource costs of different I/O strategies.
