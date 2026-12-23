# vix::files::File

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
class File
{
public:
    File() = delete;

    File(const File&) = delete;

    File& operator=(const File&) = delete;

    File(File&&) noexcept;

    File& operator=(File&&) = delete;

    ~File();

    [[nodiscard]] bool is_open() const noexcept;
    [[nodiscard]] FileAccess access() const noexcept;
    [[nodiscard]] OpenDisposition disposition() const noexcept;
    [[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);
    [[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
    [[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);
    [[nodiscard]] vix::Result<std::uint64_t> tell() const;
    [[nodiscard]] vix::Result<void> flush();
    [[nodiscard]] vix::Result<void> close();

private:
    // Native descriptor and implementation access omitted from this excerpt.
};
```

Provides controlled access to an open file.

File represents an opened regular file and owns its underlying operating-system file descriptor.

It supports:

- Reading and writing bytes.

- Moving the current file position.

- Querying the current position.

- Flushing written data.

- Explicitly closing the file.

Create a `File` using [`vix::files::open()`](/docs/reference/files/functions/open/) with an appropriate [`OpenOptions`](/docs/reference/files/types/openoptions/) value.

**Ownership.** File has exclusive ownership of its native descriptor.

A File cannot be copied, but it can be move-constructed. Moving transfers ownership to the new File.

The destructor releases an open descriptor.

**Reading and writing.** read_some() and write_some() may process fewer bytes than requested.

Applications must inspect the returned byte count and repeat operations when necessary.

**Error handling.** Expected filesystem failures are reported through [`vix::Result<T>`](/docs/standard/results-errors/).

Accessing a closed file or performing an operation incompatible with its access mode violates the File contract and terminates the process.

**Resource lifetime.** Use close() when closing errors must be observed.

The destructor also releases an open descriptor, but does not report closing errors.

File operations use the underlying platform's filesystem behavior and error reporting.

**Thread safety.** The public interface does not establish overlapping operations on one `File` instance. Coordinate reads, writes, seeking, flush, close, move, and destruction. `is_open()`, `access()`, and `disposition()` do not make concurrent mutation safe. Distinct `File` objects can still refer to the same underlying file, whose state then requires application-level coordination.


## Public members

- [`File`](/docs/reference/files/types/file/constructor/): Default construction is not supported.
- [`operator=`](/docs/reference/files/types/file/assignment/): Copy assignment is not supported.
- [`~File`](/docs/reference/files/types/file/destructor/): Destroys the File and releases its descriptor.
- [`is_open`](/docs/reference/files/types/file/is_open/): Checks whether the file is open.
- [`access`](/docs/reference/files/types/file/access/): Returns the file's configured access mode.
- [`disposition`](/docs/reference/files/types/file/disposition/): Returns the file's opening disposition.
- [`read_some`](/docs/reference/files/types/file/read_some/): Reads bytes from the current file position.
- [`write_some`](/docs/reference/files/types/file/write_some/): Writes bytes at the current file position.
- [`seek`](/docs/reference/files/types/file/seek/): Changes the current file position.
- [`tell`](/docs/reference/files/types/file/tell/): Returns the current file position.
- [`flush`](/docs/reference/files/types/file/flush/): Flushes written file data.
- [`close`](/docs/reference/files/types/file/close/): Closes the file and releases its descriptor.

## Example

Given a `File` opened for reading, inspect the actual transfer count:

```cpp
std::array<std::byte, 256> buffer{};
auto read = file.read_some(buffer);

if (read)
{
    const auto count = read.value();
    // Process only buffer[0] through buffer[count - 1].
}
```

See [reading files](/docs/domains/files/reading-files/) for a complete program and end-of-file handling.

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L123)
- [FilesPosix.cpp: POSIX file operations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L238)
- [FilesWindows.cpp: Windows file operations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L276)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
