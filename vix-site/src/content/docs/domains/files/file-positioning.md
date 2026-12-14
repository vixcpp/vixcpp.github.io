# File positioning

An open `File` has a current byte position. A successful read advances that position by the number of bytes read, and an ordinary write starts at the current position and advances it by the number of bytes written. Use `seek()` to change the position without transferring data and `tell()` to inspect it.

Positioning is useful when working with binary formats, reading a particular section of a file, revisiting previously read data or updating a fixed-size field without rewriting the entire file. The position is measured in bytes, not characters, lines or records.

```cpp
#include <vix/files/Files.hpp>
```

The positioning operations are members of `vix::files::File`:

```cpp
[[nodiscard]] vix::Result<std::uint64_t> seek(
    std::int64_t offset, SeekOrigin origin);

[[nodiscard]] vix::Result<std::uint64_t> tell() const;
```

Both require an open file. They can be used with read-only, write-only and read-write access. Calling either method on a closed or moved-from `File` terminates the process. Native positioning failures are returned as errors.

## Offsets and origins

`SeekOrigin` determines the reference point from which the signed offset is applied.

| Origin | Reference point | Example |
| --- | --- | --- |
| `SeekOrigin::begin` | Beginning of the file | `seek(12, SeekOrigin::begin)` selects byte 12. |
| `SeekOrigin::current` | Current file position | `seek(-4, SeekOrigin::current)` moves back four bytes. |
| `SeekOrigin::end` | Current end of the file | `seek(-8, SeekOrigin::end)` selects the start of the last eight bytes, if the file is large enough. |

The result of a successful seek is the resulting absolute position, regardless of which origin was used. Positions are zero-based. For an unchanged file containing five bytes, the byte positions are 0 through 4; position 5 denotes the end of the file.

```text
Position    0   1   2   3   4   5
            A   B   C   D   E   EOF
```

A negative offset is valid when the resulting position is valid. For example, `seek(-2, SeekOrigin::end)` selects position 3 in the file above. `seek(-1, SeekOrigin::begin)` requests a position before the beginning and fails on Linux. An offset of zero with `SeekOrigin::current` leaves the position unchanged; `tell()` is the more direct way to query it.

The signed offset is an `std::int64_t`, while the returned position is an `std::uint64_t`. This distinction allows backward movement without representing successful positions as negative values. The types do not guarantee that every representable offset is supported by the native filesystem. When converting an unsigned offset obtained from metadata or an external file format, check that it fits in `std::int64_t` before passing it to `seek()`. Check arithmetic on offsets and lengths before performing it as well; the native seek cannot detect arithmetic overflow that has already occurred in the calling program.

## Reading a fixed-size field

A file format may place information at a known byte offset or at a fixed distance from the end of the file. The following program reads the final four bytes of `record.bin`. It opens the file in read-only mode and treats an incomplete field as an application error.

```cpp
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <iostream>
#include <span>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("record.bin");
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
    auto position = file.seek(-4, SeekOrigin::end);
    if (!position)
    {
        std::cerr << position.error().message() << '\n';
        return 1;
    }

    std::array<std::byte, 4> field{};
    std::size_t received = 0;
    while (received < field.size())
    {
        auto result = file.read_some(std::span{field}.subspan(received));
        if (!result)
        {
            std::cerr << result.error().message() << '\n';
            return 1;
        }
        if (result.value() == 0)
        {
            std::cerr << "Incomplete field\n";
            return 1;
        }
        received += result.value();
    }

    auto end = file.tell();
    if (!end)
    {
        std::cerr << end.error().message() << '\n';
        return 1;
    }

    if (auto closed = file.close(); !closed)
    {
        std::cerr << closed.error().message() << '\n';
        return 1;
    }

    std::cout << "Field offset: " << position.value() << '\n';
    std::cout << "Field: ";
    std::cout.write(reinterpret_cast<const char*>(field.data()), field.size());
    std::cout << "\nFinal position: " << end.value() << '\n';
    return 0;
}
```

With an unchanged `record.bin` containing the eight ASCII bytes `DATAEND!` (without a trailing newline), the program prints:

```text
Field offset: 4
Field: END!
Final position: 8
```

A seek does not validate the contents of the selected region. Even if the seek succeeds, a later read may return fewer bytes than requested. The loop is therefore necessary for a fixed-size field. In a real binary format the field must also be interpreted according to its byte order and representation. Reading bytes into a buffer does not deserialize them into a C++ object.

If the file changes between seeking and reading, the selected region may no longer contain the intended field. Files does not provide a snapshot or lock for the sequence of operations.

## Updating bytes in place

Opening an existing file with `OpenOptions::existing(FileAccess::write)` or `FileAccess::read_write` does not request truncation. A subsequent write at a selected position replaces bytes at that position; it does not insert bytes or shift the remaining contents. A write that reaches beyond the previous end may extend the file.

The following program creates a new file containing `ABCDE`, opens it for read-write access and replaces the two bytes starting at offset 1. It uses exclusive creation so that running the example cannot overwrite an existing `position-example.bin`. Run it in a private working directory; a second run fails if the example file is still there.

```cpp
#include <vix/files/Files.hpp>

#include <cstddef>
#include <iostream>
#include <span>
#include <string_view>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("position-example.bin");
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto initial = write_utf8(path.value(), "ABCDE", WriteOptions::create_new());
    if (!initial)
    {
        std::cerr << initial.error().message() << '\n';
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read_write));
    if (!opened)
    {
        std::cerr << opened.error().message() << '\n';
        return 1;
    }

    auto file = opened.take();
    if (auto position = file.seek(1, SeekOrigin::begin); !position)
    {
        std::cerr << position.error().message() << '\n';
        return 1;
    }

    constexpr std::string_view replacement = "xy";
    auto remaining = std::as_bytes(std::span{replacement.data(), replacement.size()});
    while (!remaining.empty())
    {
        auto result = file.write_some(remaining);
        if (!result)
        {
            std::cerr << result.error().message() << '\n';
            return 1;
        }
        if (result.value() == 0)
        {
            std::cerr << "Write made no progress\n";
            return 1;
        }
        remaining = remaining.subspan(result.value());
    }

    if (auto closed = file.close(); !closed)
    {
        std::cerr << closed.error().message() << '\n';
        return 1;
    }

    auto contents = read_utf8(path.value(), ReadLimit{5});
    if (!contents)
    {
        std::cerr << contents.error().message() << '\n';
        return 1;
    }
    std::cout << contents.value() << '\n';
    return 0;
}
```

The output is `AxyDE`. The file still contains five bytes. After the last write, the position of the open file was 3; the following whole-file read opens a separate resource and reads from the beginning.

An in-place update is not transactional. If an error occurs after some bytes have been written, the old field is not restored. If the application requires an atomic or durable update, it needs an appropriate storage protocol rather than a sequence of seeks and writes. See [Writing files](/docs/domains/files/writing-files/) for the distinction between writing, synchronization and closing.

## Seeking beyond the end

Seeking beyond the end of a regular file does not by itself change the file size. Reading from that position on an unchanged regular file returns zero bytes when a nonempty buffer is supplied. A subsequent write at that position can extend the file, subject to native limits and available resources.

For example, starting with a three-byte file, a successful `seek(8, SeekOrigin::begin)` sets the position to 8 without extending the file. Writing one byte at that position extends the logical size to nine bytes. On the Linux filesystem used for validation, reads of the intervening unwritten region returned zero bytes. The filesystem may represent the unwritten region as a hole in a sparse file instead of allocating physical blocks for the whole region.

Files does not expose sparse allocation controls, hole enumeration or a dedicated truncate operation on an open `File`. It does not guarantee how much physical storage a seek followed by a write will allocate. In particular, do not use an unchecked offset from an external format to extend a destination file: a small write at a large offset can create a file with a very large logical size.

The public API uses 64-bit positions. In the POSIX provider, the offset is converted to native `off_t` and passed to `lseek()`; the Windows provider uses `_lseeki64()`. The POSIX implementation does not explicitly check whether the conversion fits a narrower `off_t`. The representable range therefore also depends on the target ABI and filesystem. Positioning and writing beyond 4 GiB have been verified on Linux x86-64; this is not a claim that every configured target or storage format accepts files of that size.

## Positioning in append mode

`OpenOptions::append_existing()` and `OpenOptions::append_or_create()` direct writes to the end of the file. Calling `seek()` on an append-mode file does not disable that policy. A seek to the beginning followed by a write appends the new bytes instead of replacing the first bytes.

The POSIX provider uses `O_APPEND`; the Windows provider configures the C runtime descriptor with `_O_APPEND`. The public append contract does not establish portable atomicity for a series of writes or for a complete application record. Use a non-append opening policy for in-place updates. See [Opening files](/docs/domains/files/opening-files/) for the access and disposition combinations.

## Positioning and concurrent access

A position belongs to an open native resource, not to a `Path`. Independently opened files normally have independent positions even when they refer to the same underlying object. Moving a `File` transfers its resource and preserves the current native position.

The current position and the file size are different quantities. `tell()` reports the former; `info()` can report the latter for a path. Seeking to the end can also return an observed end position, but it changes the current position and does not freeze the size. A subsequent write by another process may make that observation obsolete. Metadata queried by path may even refer to a different object from an already-open file if the path has been replaced.

Files does not expose positioned read or write operations that take an absolute offset without changing the current position. If several threads use the same open resource, a seek followed by a read or write must be coordinated as a single application-level sequence. Separate native resources with independent positions do not, by themselves, isolate the underlying file contents. See [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/) for these distinctions.

## Positioning failures

The current POSIX and Windows providers translate a failed native seek with `EINVAL` to `errors::invalid_offset`. Other native failures are translated through the respective provider's error mapping, with `errors::io_failure` as the fallback for positioning operations. `tell()` uses the native error mapping without the special `invalid_offset` branch. A failed seek is not a contract violation simply because its offset is invalid; inspect the returned `Result` and do not continue a dependent transfer as if the requested position had been established.

The API provides no guarantee of maximum seek latency and no cancellation or deadline parameter. All positioning operations are synchronous. See [Error handling](/docs/domains/files/error-handling/) for the distinction between operational failures and invalid object use, and [Streaming I/O](/docs/domains/files/streaming-io/) for correct transfer loops.
