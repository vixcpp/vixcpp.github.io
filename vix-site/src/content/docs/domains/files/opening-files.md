## Opening files {#opening-files}

Use `open()` when an application needs to keep a file open across several operations. Unlike `read_all()` and `write_all()`, which manage the lifetime of a file internally, `open()` returns a `File` that the caller owns. The caller can read, write, seek, flush and close the file according to the selected access mode.

```cpp
#include <vix/files/Files.hpp>
```

The function is declared in the `vix::files` namespace:

```cpp
[[nodiscard]] vix::Result<File> open(const Path& path, OpenOptions options);
```

Opening a file requires two decisions: what the application is allowed to do with the open file, and what should happen if the path already exists or is missing. `OpenOptions` represents both decisions. It has no default constructor; use one of its named factory functions.

### Access modes {#opening-files--access-modes}

`FileAccess` controls whether the returned file can be used for reading, writing or both.

| Access | `read_some()` | `write_some()` |
| --- | --- | --- |
| `FileAccess::read` | Yes | No |
| `FileAccess::write` | No | Yes |
| `FileAccess::read_write` | Yes | Yes |

These modes describe access through the returned `File`, not the permissions of the filesystem object. Requesting write access does not change the permissions of an existing file. The operating system may refuse the request.

A successful write-only open is not sufficient to call `read_some()`. Calling a transfer method with an incompatible access mode violates the `File` contract and terminates the process rather than returning a permission error. Check the intended access at the point where the file is opened.

`File::access()` and `File::disposition()` report the access and disposition used to open a file. Both require an open `File`. They do not query the permissions of the underlying object or indicate whether the object was newly created.

### Opening dispositions {#opening-files--opening-dispositions}

The disposition specifies what to do with the destination at the time of opening. For an ordinary regular file, the policies are as follows. Permissions, filesystem restrictions and other operational failures may still prevent an otherwise permitted operation.

| Factory | Missing file | Existing file | Access |
| --- | --- | --- | --- |
| [`existing(access)`](/docs/reference/files/types/openoptions/existing/) | Fail | Open without truncating | Caller-selected |
| [`open_or_create(access)`](/docs/reference/files/types/openoptions/open_or_create/) | Create | Open without truncating | Caller-selected |
| [`create_new(access)`](/docs/reference/files/types/openoptions/create_new/) | Create | Fail | Caller-selected |
| [`truncate_existing()`](/docs/reference/files/types/openoptions/truncate_existing/) | Fail | Truncate | Write only |
| [`create_or_truncate()`](/docs/reference/files/types/openoptions/create_or_truncate/) | Create | Truncate | Write only |
| [`append_existing()`](/docs/reference/files/types/openoptions/append_existing/) | Fail | Open for appending | Write only |
| [`append_or_create()`](/docs/reference/files/types/openoptions/append_or_create/) | Create | Open for appending | Write only |

The first three factories take a `FileAccess` argument. The remaining four select `FileAccess::write` themselves. There is no public factory combining append or truncation with `FileAccess::read_write`.

`OpenOptions::existing(FileAccess::write)` does not truncate the file. Conversely, `truncate_existing()` discards the existing contents during opening, before the application calls `write_some()`. These are different operations even though both return a write-only file.

The options are values. Their `access()` and `disposition()` methods can be inspected without opening anything. The corresponding `OpenDisposition` enumeration contains `existing`, `open_or_create`, `create_new`, `truncate_existing`, `create_or_truncate`, `append_existing` and `append_or_create`.

Creating a file does not create missing parent directories. Use the directory creation operations separately if the application needs to establish a directory hierarchy.

#### Opening without truncation {#opening-files--opening-without-truncation}

For a file that must already exist, use `existing()`:

```cpp
auto opened = open(path, OpenOptions::existing(FileAccess::read));
```

Here and in the short excerpts below, `path` is a previously constructed `Path`, and the names are in scope from `vix::files`.

Use `existing(FileAccess::read_write)` when a program needs to inspect and modify an existing file through the same open resource. Use `open_or_create(FileAccess::read_write)` when an absent file should instead be created. Neither option clears an existing file, and subsequent writes can still overwrite its contents at the current position. A shorter overwrite does not automatically remove the old bytes beyond the written region.

The create-capable factories also accept `FileAccess::read`. This does not express an existing-only read: the options permit creation, and the returned object remains read-only. Creation with this combination was verified on Linux; the native platform and its permissions determine whether it succeeds elsewhere. To read a file without creating it, use `existing(FileAccess::read)`.

#### Creating a new file {#opening-files--creating-a-new-file}

`create_new()` asks the provider to create a file exclusively. It does not require the caller to check `exists()` first. On Linux, an existing ordinary file produces `errors::already_exists`. A separate existence check is not equivalent to exclusive creation, because the filesystem can change between the check and the open.

The following program creates an empty `notes.txt` in its working directory and closes it. Run it in a directory reserved for the example.

```cpp
#include <vix/files/Files.hpp>

#include <cstdio>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("notes.txt");
    if (!path)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::create_new(FileAccess::write));
    if (!opened)
    {
        if (opened.error().identity() == errors::already_exists)
        {
            std::fputs("notes.txt already exists\n", stderr);
        }
        return 1;
    }

    auto file = opened.take();
    auto closed = file.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
```

The first execution in an empty directory exits with status `0` and creates a zero-length file. A second execution reports `notes.txt already exists` and exits with status `1`, without truncating that file. The message is supplied by the program, not by the native error translator.

The exclusive creation policy does not lock the file against subsequent access by other processes. It controls the creation operation, not all future operations on the object.

#### Truncating an existing file {#opening-files--truncating-an-existing-file}

Use `truncate_existing()` when the file must already exist and its previous contents are no longer needed. Use `create_or_truncate()` when the same operation should also create an absent file.

Opening with either option is destructive. There is no rollback if opening progresses far enough to truncate the file but a later native validation fails, or if a subsequent write fails. Closing an otherwise unused file opened with truncation does not restore the previous contents.

For whole-file replacement, `write_all()` and `write_utf8()` expose the corresponding destination policies through `WriteOptions`. See [Writing files](/docs/domains/files/#writing-files). None of these policies establishes a transactional update.

### Appending {#opening-files--appending}

`append_existing()` and `append_or_create()` preserve the existing contents and direct writes to the end of the file. The first requires the file to exist; the second permits creation.

The position reported by `tell()` immediately after opening an append file is not a portable way to determine the end of the file. The append policy applies to writes, not to a guarantee about the initial position. Seeking is still available, but on Linux a subsequent append write goes to the end rather than overwriting data at the selected offset.

The following program appends a short entry to `events.log`. It loops over the remaining bytes because `write_some()` may complete only part of a transfer.

```cpp
#include <vix/files/Files.hpp>

#include <span>
#include <string_view>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("events.log");
    if (!path)
    {
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::append_or_create());
    if (!opened)
    {
        return 1;
    }

    auto file = opened.take();
    constexpr std::string_view entry = "started\n";
    auto remaining = std::as_bytes(std::span{entry.data(), entry.size()});

    while (!remaining.empty())
    {
        auto written = file.write_some(remaining);
        if (!written)
        {
            return 1;
        }
        remaining = remaining.subspan(written.value());
    }

    auto closed = file.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ vix main.cpp
```

Running the program twice in a fresh directory produces the following contents:

```text
started
started
```

Append does not establish an application-level record boundary or a portable guarantee of atomicity between concurrent writers. An entry written in several calls can interleave with other writes. The POSIX provider uses native append mode; the Windows provider uses the CRT append flag. Their concurrency semantics must not be assumed identical. Applications requiring coordinated logging must provide that coordination separately.

The example closes the file explicitly but does not call `flush()`. A successful execution does not guarantee that the new entry will survive a power failure.

### Native filesystem behavior {#opening-files--native-filesystem-behavior}

The POSIX provider uses native access and creation flags, including exclusive creation, truncation and append where requested. New files are requested with mode `0666` (read and write permission bits); the effective permissions depend on the process umask and filesystem rules. `OpenOptions` does not expose custom creation permissions.

The Windows provider uses `CreateFileW()` and converts the resulting handle to a binary-mode CRT descriptor. It requests sharing for reading, writing and deletion. Files does not expose an exclusive-sharing policy or an interface for configuring Windows security descriptors.

Files is intended to open regular files. On both providers, native opening precedes the final type check. Where available, the POSIX provider uses `O_NONBLOCK` before checking that the opened object is a regular file. It rejects FIFOs and devices after that check without waiting for a peer. There is no public timeout or cancellation parameter for `open()`.

Write-capable opening is intended to reject a final symbolic link; read-only opening may follow links. This is not a general path containment guarantee. Intermediate components, platform-specific link behavior and concurrent changes to the filesystem remain relevant. In the Windows implementation, the final reparse-point and regular-file checks occur after the native opening call. The effects of destructive dispositions in these cases have not been fully validated on Windows. See [Security considerations](/docs/domains/files/#security).

Where `O_CLOEXEC` is available, Vix 3.0.1 sets close-on-exec at POSIX file opening. Programs launching child processes should still define their process-inheritance policy across platforms. See [Resource ownership](/docs/domains/files/#resource-ownership) for the lifetime and inheritance limitations.

### Opening failures {#opening-files--opening-failures}

An unsuccessful `open()` returns an `Error`. Common identities include `errors::not_found`, `errors::already_exists`, `errors::permission_denied`, `errors::not_a_file`, `errors::symlink_not_allowed` and `errors::resource_exhausted`. The precise identity depends on the native failure and the provider's error translation. This is not an exhaustive list or a guarantee that the same failure is classified identically everywhere.

An error does not imply that the filesystem was unchanged. Creation or truncation may already have taken effect before a subsequent validation or resource acquisition step failed. Retrying a destructive open without inspecting the state and the original error can therefore have unintended consequences.

When opening succeeds, the returned `File` owns the native descriptor. Move the value out of the result with `take()` when transferring ownership, or use `value()` to access it through the result. Destroying the owner releases the descriptor; call `close()` explicitly when its result matters.

The dispositions shown here apply to Vix 3.0.2. Their effect still depends on the native provider and filesystem. See [Platform support](/docs/domains/files/#platform-support) for target-specific restrictions.

See also [Reading files](/docs/domains/files/#reading-files), [Streaming I/O](/docs/domains/files/#streaming-io), [File positioning](/docs/domains/files/#file-positioning) and [Error handling](/docs/domains/files/#error-handling).

### Source code {#opening-files--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares `open()`.
- [Options.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp) defines access and disposition policies.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement native opening.

### Related documentation {#opening-files--related-documentation}

- [OpenOptions](/docs/reference/files/types/openoptions/) defines each factory and policy.
- [Resource ownership](/docs/domains/files/#resource-ownership) explains the returned `File` lifetime.
