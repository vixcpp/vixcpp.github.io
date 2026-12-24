## File positioning {#file-positioning}

An open `File` has a current byte position. A successful read advances that position by the number of bytes read, and an ordinary write starts at the current position and advances it by the number of bytes written. Use `seek()` to change the position without transferring data and `tell()` to inspect it.

Positioning is useful when working with binary formats, reading a particular section of a file, revisiting previously read data or updating a fixed-size field without rewriting the entire file. The position is measured in bytes, not characters, lines or records.

```cpp
#include <vix/files/Files.hpp>
```

The positioning operations are members of `vix::files::File`:

```cpp
[[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);

[[nodiscard]] vix::Result<std::uint64_t> tell() const;
```

Both require an open file. They can be used with read-only, write-only and read-write access. Calling either method on a closed or moved-from `File` terminates the process. Native positioning failures are returned as errors.

### Offsets and origins {#file-positioning--offsets-and-origins}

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

### Seeking to a position {#file-positioning--seeking-to-a-position}

The following program seeks two bytes back from the end of `input.txt` and reports the resulting position. Create a five-byte file before running it.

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

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    auto position = file.seek(-2, SeekOrigin::end);
    if (!position)
    {
        return 1;
    }

    auto current = file.tell();
    if (!current)
    {
        return 1;
    }
    if (!file.close())
    {
        return 1;
    }

    return vix::print("Position:", current.value()) ? 0 : 1;
}
```

```console
$ printf ABCDE > input.txt
$ vix main.cpp
Position: 3
```

For a five-byte file, the position is 3. Seeking does not read bytes or change the file size. The file can change between seeking and a later read, so the position does not reserve the selected region.

### Updating bytes in place {#file-positioning--updating-bytes-in-place}

Opening an existing file with `OpenOptions::existing(FileAccess::write)` or `FileAccess::read_write` does not request truncation. A subsequent write at a selected position replaces bytes at that position; it does not insert bytes or shift the remaining contents. A write that reaches beyond the previous end may extend the file.

The following program creates `ABCDE`, seeks to byte 1 and replaces that byte. Exclusive creation prevents a repeat run from overwriting the example file.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("position-example.bin");
    if (!path)
    {
        return 1;
    }

    auto initial = write_utf8(path.value(), "ABCDE", WriteOptions::create_new());
    if (!initial)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read_write));
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    if (auto position = file.seek(1, SeekOrigin::begin); !position)
    {
        return 1;
    }

    const std::array<std::byte, 1> replacement{std::byte{0x78}};
    auto written = file.write_some(replacement);
    if (!written || written.value() != replacement.size())
    {
        return 1;
    }

    if (auto closed = file.close(); !closed)
    {
        return 1;
    }

    auto contents = read_utf8(path.value(), ReadLimit{5});
    if (!contents)
    {
        return 1;
    }
    return vix::print(contents.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
AxCDE
```

The output is `AxCDE`. The file still contains five bytes. After the write, the position of the open file was 2; the following whole-file read opens a separate resource and reads from the beginning.

An in-place update is not transactional. If an error occurs after some bytes have been written, the old field is not restored. If the application requires an atomic or durable update, it needs an appropriate storage protocol rather than a sequence of seeks and writes. See [Writing files](/docs/domains/files/#writing-files) for the distinction between writing, synchronization and closing.

### Seeking beyond the end {#file-positioning--seeking-beyond-the-end}

Seeking beyond the end of a regular file does not by itself change the file size. Reading from that position on an unchanged regular file returns zero bytes when a nonempty buffer is supplied. A subsequent write at that position can extend the file, subject to native limits and available resources.

For example, starting with a three-byte file, a successful `seek(8, SeekOrigin::begin)` sets the position to 8 without extending the file. Writing one byte at that position extends the logical size to nine bytes. On the Linux filesystem used for validation, reads of the intervening unwritten region returned zero bytes. The filesystem may represent the unwritten region as a hole in a sparse file instead of allocating physical blocks for the whole region.

Files does not expose sparse allocation controls, hole enumeration or a dedicated truncate operation on an open `File`. It does not guarantee how much physical storage a seek followed by a write will allocate. In particular, do not use an unchecked offset from an external format to extend a destination file: a small write at a large offset can create a file with a very large logical size.

The public API uses 64-bit positions. In the POSIX provider, the offset is converted to native `off_t` and passed to `lseek()`; the Windows provider uses `_lseeki64()`. The POSIX implementation does not explicitly check whether the conversion fits a narrower `off_t`. The representable range therefore also depends on the target ABI and filesystem. Positioning and writing beyond 4 GiB have been verified on Linux x86-64; this is not a claim that every configured target or storage format accepts files of that size.

### Positioning in append mode {#file-positioning--positioning-in-append-mode}

`OpenOptions::append_existing()` and `OpenOptions::append_or_create()` direct writes to the end of the file. Calling `seek()` on an append-mode file does not disable that policy. A seek to the beginning followed by a write appends the new bytes instead of replacing the first bytes.

The POSIX provider uses `O_APPEND`; the Windows provider configures the C runtime descriptor with `_O_APPEND`. The public append contract does not establish portable atomicity for a series of writes or for a complete application record. Use a non-append opening policy for in-place updates. See [Opening files](/docs/domains/files/#opening-files) for the access and disposition combinations.

### Positioning and concurrent access {#file-positioning--positioning-and-concurrent-access}

A position belongs to an open native resource, not to a `Path`. Independently opened files normally have independent positions even when they refer to the same underlying object. Moving a `File` transfers its resource and preserves the current native position.

The current position and the file size are different quantities. `tell()` reports the former; `info()` can report the latter for a path. Seeking to the end can also return an observed end position, but it changes the current position and does not freeze the size. A subsequent write by another process may make that observation obsolete. Metadata queried by path may even refer to a different object from an already-open file if the path has been replaced.

Files does not expose positioned read or write operations that take an absolute offset without changing the current position. If several threads use the same open resource, a seek followed by a read or write must be coordinated as a single application-level sequence. Separate native resources with independent positions do not, by themselves, isolate the underlying file contents. See [Concurrency and consistency](/docs/domains/files/#concurrency-and-consistency) for these distinctions.

### Positioning failures {#file-positioning--positioning-failures}

The current POSIX and Windows providers translate a failed native seek with `EINVAL` to `errors::invalid_offset`. Other native failures are translated through the respective provider's error mapping, with `errors::io_failure` as the fallback for positioning operations. `tell()` uses the native error mapping without the special `invalid_offset` branch. A failed seek is not a contract violation simply because its offset is invalid; inspect the returned `Result` and do not continue a dependent transfer as if the requested position had been established.

The API provides no guarantee of maximum seek latency and no cancellation or deadline parameter. All positioning operations are synchronous. See [Error handling](/docs/domains/files/#error-handling) for the distinction between operational failures and invalid object use, and [Streaming I/O](/docs/domains/files/#streaming-io) for correct transfer loops.

### Source code {#file-positioning--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) declares `seek()` and `tell()`; [Options.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp) declares `SeekOrigin`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement native positioning.

### Related documentation {#file-positioning--related-documentation}

- [File](/docs/reference/files/types/file/) defines the complete handle contract.
- [Streaming I/O](/docs/domains/files/#streaming-io) covers partial transfers after positioning.
