## Reading files {#reading-files}

Files provides two functions for reading the complete contents of a file: `read_all()` for binary data and `read_utf8()` for UTF-8 text. Both require a `ReadLimit`. If the application needs to process a file without retaining all of its contents in memory, use `File::read_some()` instead.

```cpp
#include <vix/files/Files.hpp>
```

The reading functions are declared in `vix::files`:

```cpp
[[nodiscard]] vix::Result<std::vector<std::byte>> read_all(
    const Path& path, ReadLimit limit);

[[nodiscard]] vix::Result<std::string> read_utf8(
    const Path& path, ReadLimit limit);
```

Both functions open an existing file for reading, manage the lifetime of the open file internally and return an error if the operation fails. They do not create a missing file. A read-only open may follow symbolic links.

### Reading binary data {#reading-files--reading-binary-data}

`read_all()` returns a `std::vector<std::byte>` containing the bytes read from the file. It does not interpret their encoding or assume that the contents represent text. Use it for binary formats, images, serialized data or other inputs where the original byte representation matters.

The following program reads `input.bin` and reports its byte count. It does not interpret or modify the bytes.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("input.bin");
    if (!path)
    {
        return 1;
    }

    auto result = read_all(path.value(), ReadLimit{1024 * 1024});
    if (!result)
    {
        return 1;
    }

    return vix::print(result.value().size(), "bytes") ? 0 : 1;
}
```

```console
$ printf '\101\000\377\102' > input.bin
$ vix main.cpp
4 bytes
```

An input containing the four bytes `41 00 ff 42` reports four bytes. The zero byte and `ff` are ordinary binary data. The function loads the entire file; use `read_some()` when only a small part is needed.

### Reading UTF-8 text {#reading-files--reading-utf-8-text}

`read_utf8()` reads the complete file and checks that its contents form a valid UTF-8 byte sequence. It returns a `std::string` on success, or `errors::invalid_utf8` if the encoding is invalid. The function rejects incomplete sequences, invalid continuation bytes, overlong encodings, encoded surrogate code points and values outside the Unicode range.

A successful read does not imply that the string is valid JSON, a valid configuration file or a valid input to any other parser. Encoding validation and format validation are separate operations.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("input.txt");
    if (!path)
    {
        return 1;
    }

    auto text = read_utf8(path.value(), ReadLimit{64 * 1024});
    if (!text)
    {
        return 1;
    }

    return vix::print(text.value()) ? 0 : 1;
}
```

```console
$ printf ABC > input.txt
$ vix main.cpp
ABC
```

Files does not convert other encodings to UTF-8. A UTF-8 byte order mark, if present, remains in the string. Line endings are preserved, including CRLF on Windows, where the provider opens descriptors in binary mode. The Windows behavior follows from the provider implementation and has not been verified in a native Windows run for this example.

Unlike a path constructed with `Path::from_utf8()`, UTF-8 file contents may contain embedded NUL bytes. Use the string's size when passing such contents to another component. An API expecting a NUL-terminated C string may interpret only the portion before the first NUL.

### Choosing a read limit {#reading-files--choosing-a-read-limit}

`ReadLimit` is an explicit maximum number of content bytes. It has no default constructor. Its `bytes()` member returns the configured value as a `std::uint64_t`.

```cpp
constexpr auto config_limit = vix::files::ReadLimit{16 * 1024};
static_assert(config_limit.bytes() == 16384);
```

The limit is inclusive. A file containing exactly 16,384 bytes is accepted by `read_all()` with this limit, provided the read and close succeed. A file containing one additional byte is rejected with `errors::size_limit_exceeded`. For `read_utf8()`, encoding validation must also succeed.

A zero limit permits only empty content. An empty file is a successful read and returns an empty vector or string; it is not treated as a missing file.

`ReadLimit::maximum()` constructs a limit of `UINT64_MAX`. This removes a practical application-level bound but does not increase the memory available to the process, the maximum size of a container or the limits imposed by the filesystem. Prefer a finite limit derived from the expected input format or the application's resource requirements.

The limit counts bytes, not Unicode code points or characters displayed on screen. For example, the UTF-8 representation of `é` occupies two bytes, even though it represents one code point.

#### What the limit controls {#reading-files--what-the-limit-controls}

The implementation reads into a temporary 64 KiB buffer and checks each returned byte count against the remaining limit before adding those bytes to the result. It does not rely on a preliminary file size check. A file that grows during a read can therefore still exceed the limit.

An exceeded limit produces an error, not a vector or string containing the permitted prefix. The implementation can read beyond the requested content limit before detecting the excess. Even a limit of zero involves opening the file and attempting a read.

For a file that is both too large and invalid UTF-8, `read_utf8()` checks the size through `read_all()` before validating the encoding. If the read reaches the size limit error first, that error is returned instead of `invalid_utf8`.

### Memory requirements {#reading-files--memory-requirements}

Whole-file reads retain the content in memory. `read_all()` accumulates data in a vector whose capacity can exceed its size. In addition to that vector, it allocates a 64 KiB temporary buffer. `read_utf8()` first obtains the byte vector and then constructs a string, so both representations exist temporarily during conversion and validation.

A read limit is therefore not a memory budget. In particular, allowing 64 MiB of UTF-8 content does not restrict peak process memory to 64 MiB. Allocation failures handled by the Standard's allocation policy terminate the process rather than producing `size_limit_exceeded` or another recoverable Files error.

When the file can be processed incrementally, use a caller-provided buffer. For example, a loop reading 4 KiB at a time does not need to retain previous chunks unless the application chooses to do so. See [Streaming I/O](/docs/domains/files/#streaming-io) for complete transfer loops and [Memory and performance](/docs/domains/files/#memory-and-performance) for the resource costs of each approach.

### Reading from an open file {#reading-files--reading-from-an-open-file}

`File::read_some()` is the lower-level reading primitive:

```cpp
[[nodiscard]] vix::Result<std::size_t> read_some(
    std::span<std::byte> buffer);
```

It requires an open `File` with `FileAccess::read` or `FileAccess::read_write`. It advances the file position by the number of bytes read. A successful read may fill only part of the buffer; the returned count is the only portion of the buffer that should be interpreted as newly read data.

A successful return of zero indicates end-of-file when the buffer is non-empty. An empty buffer also returns zero, regardless of the current position. A short, nonzero read does not establish end-of-file and must not be used as a reason to stop a general read loop.

`read_some()` does not apply a `ReadLimit` or validate UTF-8. When decoding text incrementally, a multi-byte UTF-8 sequence can span two reads. The application must preserve the necessary decoder state across those reads rather than validate each buffer as an independent string.

See [Opening files](/docs/domains/files/#opening-files) for access modes and [File positioning](/docs/domains/files/#file-positioning) for reading from a selected offset.

### Read failures {#reading-files--read-failures}

A whole-file read can fail while opening, transferring or closing the file. `read_utf8()` can additionally fail during encoding validation. The returned `Result` contains no partial contents on failure, even if some bytes were successfully read before the error.

Some error identities relevant to reading are:

| Identity | Meaning |
| --- | --- |
| `errors::not_found` | The requested target could not be found. |
| `errors::permission_denied` | The system refused the requested access. |
| `errors::not_a_file` | The target was rejected as a non-regular file. |
| `errors::size_limit_exceeded` | The contents exceed the requested read limit. |
| `errors::invalid_utf8` | The contents failed UTF-8 validation. |
| `errors::interrupted` | An operation was interrupted, where translated by the provider. |
| `errors::resource_exhausted` | A native resource could not be allocated, where translated by the provider. |

This is not an exhaustive set. Native failures may be mapped to more specific identities or to operation-specific fallback errors. The current POSIX implementation reports interrupted reads rather than automatically retrying them. See [Error handling](/docs/domains/files/#error-handling) for recovery and diagnostic handling.

On the successful transfer path, `read_all()` explicitly closes the file and propagates a failure of that close. If a transfer or size check fails earlier, the file is released by its destructor; a separate close-time error is not returned alongside the original error.

### Reading a changing file {#reading-files--reading-a-changing-file}

The reading functions operate on an open native resource, not on an immutable snapshot. If another process changes the contents while a read is in progress, the returned data may reflect those changes. A successful result means the operation reached end-of-file within the given limit and closed successfully; it does not mean the contents were stable throughout the read.

A prior call to `info()` or `exists()` does not change this property. Use the actual result of the read, and establish a separate coordination policy if the application requires a consistent version of a file.

Files is synchronous. A read limit places no upper bound on the time taken to complete an operation, and the API provides no cancellation or deadline for reading. The current POSIX provider can also block while opening certain non-regular filesystem objects before checking their type. Restrict input to suitable files and do not depend on a read limit to enforce an execution-time budget or filesystem isolation.

For more about these conditions, see [Concurrency and consistency](/docs/domains/files/#concurrency-and-consistency), [Platform support](/docs/domains/files/#platform-support) and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations).

### Source code {#reading-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares the whole-file read operations.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implements binary accumulation and UTF-8 validation.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement native reads.

### Related documentation {#reading-files--related-documentation}

- [ReadLimit](/docs/reference/files/types/readlimit/) defines the accepted content bound.
- [Streaming I/O](/docs/domains/files/#streaming-io) explains incremental reading.
