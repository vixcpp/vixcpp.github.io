## Writing files {#writing-files}

Use `write_all()` to write a complete sequence of bytes and `write_utf8()` to write UTF-8 text. Both functions require a `WriteOptions` value that specifies what should happen if the destination already exists. They open and close the file internally. For applications that produce their output incrementally, or need to synchronize an open file before closing it, use `open()` and the operations on `File` instead.

```cpp
#include <vix/files/Files.hpp>
```

The two writing functions are declared in `vix::files`:

```cpp
[[nodiscard]] vix::Result<void> write_all(
    const Path& path,
    std::span<const std::byte> data,
    WriteOptions options);

[[nodiscard]] vix::Result<void> write_utf8(
    const Path& path,
    std::string_view text,
    WriteOptions options);
```

The span and string view refer to memory owned by the caller. Keep that memory valid and unchanged for the duration of the call. Neither function retains a reference to the supplied data after returning.

### Choosing a destination policy {#writing-files--choosing-a-destination-policy}

There is no default `WriteOptions`. The caller must decide whether the operation is allowed to create a file, replace its contents, or do either.

| Policy | Destination absent | Destination exists as a writable regular file |
| --- | --- | --- |
| `WriteOptions::create_new()` | Creates a file. | Fails. |
| `WriteOptions::replace_existing()` | Fails. | Truncates and writes the file. |
| `WriteOptions::create_or_replace()` | Creates a file. | Truncates and writes the file. |

These outcomes are subject to permissions, filesystem restrictions and other operational failures. In particular, an existing directory is not a valid destination for writing file contents.

Use `create_new()` when overwriting an existing file would be a mistake. There is no need to call `exists()` first: the exclusive creation policy is passed to the native open operation. A separate existence check cannot guarantee that a destination remains absent until the next operation.

`replace_existing()` is useful when the absence of a file should be treated as an error rather than silently creating a new one. `create_or_replace()` is suitable for output that can be regenerated, provided the application accepts the loss of the previous contents if a later write fails.

Internally, the three policies correspond to `OpenOptions::create_new(FileAccess::write)`, `OpenOptions::truncate_existing()` and `OpenOptions::create_or_truncate()`, respectively. `WriteOptions::destination_policy()` exposes the selected `DestinationPolicy`.

Neither replacement policy appends data. Both discard the previous contents during opening, before transferring the supplied bytes.

### Writing binary data {#writing-files--writing-binary-data}

`write_all()` does not interpret the contents of its input. The bytes may represent text, a binary format or arbitrary data, including zero bytes. The following program creates a four-byte file and refuses to replace an existing destination.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("sample.bin");
    if (!path)
    {
        return 1;
    }

    const std::array<std::byte, 4> bytes{std::byte{0x41}, std::byte{0x00}, std::byte{0xff},
                                         std::byte{0x42}};

    auto written = write_all(path.value(), bytes, WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    return vix::print("Wrote", bytes.size(), "bytes") ? 0 : 1;
}
```

```console
$ vix main.cpp
Wrote 4 bytes
```

Run the program in a directory where `sample.bin` does not already exist.
The file contains exactly `41 00 ff 42` in hexadecimal. Running the program again without changing the directory fails because the destination already exists. It does not overwrite the four bytes from the first run.

If the bytes represent a structured binary format, the caller is responsible for serialization, byte order, padding and versioning. Files does not serialize C++ objects or define a portable on-disk representation for them.

### Writing UTF-8 text {#writing-files--writing-utf-8-text}

`write_utf8()` checks the entire supplied string before opening the destination. If the string contains invalid UTF-8, it returns `errors::invalid_utf8` without creating or truncating the file. Valid text is passed to `write_all()` as bytes.

The following program replaces the contents of an existing `sample.txt`. Create a disposable file with that name before running it.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("sample.txt");
    if (!path)
    {
        return 1;
    }

    auto written = write_utf8(path.value(), "new text", WriteOptions::replace_existing());
    if (!written)
    {
        return 1;
    }

    return vix::print("Replaced sample.txt") ? 0 : 1;
}
```

```console
$ printf old > sample.txt
$ vix main.cpp
Replaced sample.txt
```

After a successful run, the file contains:

```text
new text
```

Any previous contents have been discarded, including bytes beyond the end of the new text. If `sample.txt` is missing, the program fails instead of creating it.

UTF-8 validation does not check the meaning of the text. Applications remain responsible for any format or content rules they require.

Embedded NUL bytes are permitted in UTF-8 content. If the supplied `std::string_view` includes them, they are written along with the other bytes. Files does not append a NUL terminator, insert a byte order mark, normalize Unicode or convert line endings. The Windows provider uses binary-mode descriptors, so the implementation also preserves LF and CRLF there; this behavior has not been validated in a native Windows run for this page.

A C++ `std::string_view` describes bytes, not necessarily UTF-8. Ensure that the source of the string uses UTF-8 if it contains non-ASCII characters.

### Writing empty content {#writing-files--writing-empty-content}

An empty span or string is valid input. The destination policy still applies even though there are no bytes to transfer. For example:

```cpp
auto result = write_utf8(path, "", WriteOptions::replace_existing());
```

If the operation succeeds, the existing file has a length of zero. With `create_new()`, an empty file is created only if the destination is absent. With `create_or_replace()`, the operation creates an empty file or truncates an existing one.

Do not treat an empty input as a request to leave the filesystem unchanged. If that is the desired application policy, check the input before calling the writing function.

### Writing through an open file {#writing-files--writing-through-an-open-file}

Whole-file writing is convenient when all the output is already available. It does not impose a content limit analogous to `ReadLimit`, nor does it need to allocate another buffer containing the complete output. If the application generates records, receives chunks or needs to write at specific offsets, it can keep a `File` open and transfer bytes as they become available.

```cpp
[[nodiscard]] vix::Result<std::size_t> write_some(
    std::span<const std::byte> buffer);
```

`File::write_some()` requires an open file with write or read-write access. It returns the number of bytes transferred, which may be smaller than the supplied buffer. With a non-empty buffer the current providers report an error if the native write makes no progress. An empty buffer returns zero without performing a native write, but the access and lifetime preconditions still apply.

The high-level `write_all()` function handles partial writes internally by passing the remaining portion of the span to successive calls to `write_some()`. It does not retry errors automatically. When writing directly to a `File`, the application must account for partial transfers itself. See [Streaming I/O](/docs/domains/files/#streaming-io) for complete loops.

For append operations, open the file with `OpenOptions::append_existing()` or `OpenOptions::append_or_create()`. `WriteOptions` does not include an append policy. When using an append disposition, do not assume that a record composed of several write calls is indivisible with respect to other writers. See [Opening files](/docs/domains/files/#opening-files) and [Concurrency and consistency](/docs/domains/files/#concurrency-and-consistency).

### Errors and partially written files {#writing-files--errors-and-partially-written-files}

An error may occur while opening the destination, transferring bytes or closing the file. `write_utf8()` can also fail during its initial encoding check. Some relevant identities are:

| Identity | Meaning |
| --- | --- |
| `errors::already_exists` | Exclusive creation was refused because a destination exists, where reported by the provider. |
| `errors::not_found` | The required destination or a path component was not found. |
| `errors::invalid_utf8` | The supplied text failed UTF-8 validation. |
| `errors::permission_denied` | The requested access was refused. |
| `errors::no_space` | The system reported insufficient storage space. |
| `errors::quota_exhausted` | A storage quota was exhausted, where translated by the provider. |
| `errors::interrupted` | A native operation was interrupted, where translated by the provider. |

Other errors are possible, including device failures and errors specific to opening, writing or closing. Use the returned identity rather than assuming that a failed write always produces `errors::write_failed`. See [Error handling](/docs/domains/files/#error-handling).

Consider replacing a nine-byte file with another nine-byte sequence. If the destination is truncated successfully, but the storage device accepts only the first three new bytes before reporting a failure, the previous contents are already gone. The destination can contain just those three bytes. A newly created file can also remain present with incomplete contents after a write failure.

`write_all()` returns no count of the bytes transferred before an error and does not remove an incomplete new destination or restore the previous contents. On a transfer failure it returns that error and releases the file through its destructor. On the successful transfer path it calls `close()` explicitly and returns its result. A close-time error does not imply that nothing was written.

These effects are part of the non-transactional writing contract. They differ from rejecting invalid UTF-8, which occurs before the destination is opened. Do not blindly repeat a destructive write after an error; determine what recovery is appropriate for the application and the selected destination policy.

### Synchronization and durability {#writing-files--synchronization-and-durability}

A successful `write_all()` or `write_utf8()` means the supplied bytes were transferred and the file was closed successfully. Neither function calls `File::flush()`. Data accepted by the operating system may still be buffered rather than committed to persistent storage.

When the application needs to request synchronization explicitly, keep a writable `File` open, complete all transfers, check the result of `flush()` and then check the result of `close()`. `flush()` uses `fsync()` on POSIX and `_commit()` on Windows. It requires an open file; on a read-only file it returns success without requesting native synchronization. A synchronization failure leaves the `File` open so that the application still controls its lifetime.

A successful synchronization request is not a complete crash-recovery protocol. For example, persistence of a newly created directory entry may require additional filesystem-specific operations. Files does not expose directory synchronization or transactional updates. If the previous version of a file must survive an interrupted update, design and validate a separate update protocol rather than relying on `create_or_replace()` or `replace_existing()`.

### Destination paths and platform behavior {#writing-files--destination-paths-and-platform-behavior}

Writing uses the permissions and path-resolution rules of the native environment. On POSIX, newly created files request mode `0666`, which is subject to the process's `umask` and other filesystem rules. `WriteOptions` does not expose a permission or ACL policy. On Windows the provider requests native sharing for reading, writing and deletion; it does not establish exclusive access to an open file.

The public writing contract rejects a final symbolic link as a destination. The POSIX provider requests `O_NOFOLLOW` for writable opens. The Windows provider opens with reparse-point handling and checks the returned handle after the native open. These mechanisms do not establish confinement within a directory or guarantee that intermediate path components cannot change. The ordering of checks and native destructive opens on Windows still requires native validation.

Replacing contents through `write_all()` is not the same operation as replacing a directory entry with `rename_replace()`. The distinction matters when other paths or open resources refer to the destination. See [Copying and renaming](/docs/domains/files/#copying-and-renaming) for the latter operation, and [Security considerations](/docs/domains/files/#security) and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) for the boundaries of the writing contract.

### Source code {#writing-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares the whole-file write operations.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp) implements binary writing and UTF-8 validation.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement native writes and synchronization.

### Related documentation {#writing-files--related-documentation}

- [WriteOptions](/docs/reference/files/types/writeoptions/) defines destination policies.
- [Streaming I/O](/docs/domains/files/#streaming-io) explains caller-managed partial writes.
