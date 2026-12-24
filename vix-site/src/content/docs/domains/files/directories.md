## Directories {#directories}

Files provides two operations for creating directories and a sequential iterator for examining their contents. `create_directory()` creates a single directory, `create_directories()` creates missing parents as well, and `iterate()` opens an existing directory for traversal.

All three operations are declared in `<vix/files/Files.hpp>` in the `vix::files` namespace.

```cpp
[[nodiscard]] vix::Result<void> create_directory(const Path &path);
[[nodiscard]] vix::Result<void> create_directories(const Path &path);
[[nodiscard]] vix::Result<DirectoryIterator> iterate(const Path &path);
```

### Creating a directory {#directories--creating-a-directory}

Use `create_directory()` when the directory must be new. Its parent must already exist. If the destination is already present, the operation fails rather than accepting the existing directory as a successful creation. This is useful when an application needs a new output directory and must not accidentally reuse one from a previous run.

Use `create_directories()` when the requirement is that a directory hierarchy exists. It accepts existing directory components and creates the missing ones. An existing component that is not a directory prevents the operation from succeeding.

| Condition | `create_directory()` | `create_directories()` |
| --- | --- | --- |
| Destination absent, parent exists | Creates the directory | Creates the directory |
| Destination is an existing directory | Fails | Succeeds |
| One or more parents are missing | Fails | Creates missing parents |
| A required component is a regular file | Fails | Fails |

These outcomes assume the filesystem permits the required operations and the paths are not being modified concurrently. An empty path is explicitly rejected by `create_directories()` with `errors::invalid_path`.

The following program creates a directory and a hierarchy beneath it. Run it in an empty working directory. A second invocation fails at the first creation because `example` already exists.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto root = Path::from_utf8("example");
    auto relative = Path::from_utf8("child/grandchild");
    if (!root || !relative)
    {
        return 1;
    }

    auto created = create_directory(root.value());
    if (!created)
    {
        return 1;
    }

    auto objects = root.value().joined(relative.value());
    auto prepared = create_directories(objects);
    if (!prepared)
    {
        return 1;
    }

    return vix::print(objects.display()) ? 0 : 1;
}
```

```console
$ vix main.cpp
example/child/grandchild
```

To accept an existing hierarchy on later invocations, use `create_directories()` for the complete path. There is no need to call `exists()` first. An existence check does not reserve a path.

#### Permissions and partial creation {#directories--permissions-and-partial-creation}

On POSIX, the provider requests directory mode `0777` when calling `mkdir()`. The effective permissions depend on the process umask, inherited access-control settings and the filesystem. Windows uses `std::filesystem::create_directory()` and `std::filesystem::create_directories()` with the native permission rules. Files has no public option for specifying a directory mode, owner or ACL.

Creating a hierarchy is not a transaction. If an intermediate directory is created successfully but a subsequent component cannot be created, the earlier directory may remain. The operation reports a failure; it does not remove the components it created. Applications should not assume the original filesystem state has been restored or recursively delete the requested path as a generic recovery action.

On POSIX, `create_directories()` checks existing components with `stat()`, which follows symbolic links. Directory creation is not a mechanism for confining access to a particular root. Use these operations on paths whose location and permissions are controlled by the application. See [Security considerations](/docs/domains/files/#security).

### Opening a directory for traversal {#directories--opening-a-directory-for-traversal}

`iterate()` returns a `Result<DirectoryIterator>`. The iterator owns its traversal state and returns the immediate entries of the directory one at a time. It does not descend into subdirectories, and it excludes the special entries `.` and `..`. No ordering is specified.

The iteration interface is declared in `<vix/files/DirectoryIterator.hpp>`:

```cpp
[[nodiscard]] bool is_open() const noexcept;
[[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
[[nodiscard]] vix::Result<void> close();
```

There are three possible outcomes of a call to `next()`:

| Result | Meaning |
| --- | --- |
| Success containing a `DirectoryEntry` | An entry was obtained. |
| Success containing `std::nullopt` | The traversal reached the end. |
| Failure containing an `Error` | The traversal could not continue normally. |

Check the `Result` before examining the optional. An empty directory is a normal case, not a failure. It produces a successful end-of-directory result on the first call to `next()`.

The following program lists the entries in an `entries` directory. It prints each path and type hint without opening the entry itself.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto path = Path::from_utf8("entries");
    if (!path)
    {
        return 1;
    }

    auto opened = iterate(path.value());
    if (!opened)
    {
        return 1;
    }

    auto directory = opened.take();
    for (;;)
    {
        auto result = directory.next();
        if (!result)
        {
            return 1;
        }

        auto entry = result.take();
        if (!entry)
        {
            break;
        }

        const char *kind = "unknown";
        switch (entry->type_hint())
        {
        case DirectoryEntryTypeHint::regular:
            kind = "file";
            break;
        case DirectoryEntryTypeHint::directory:
            kind = "directory";
            break;
        case DirectoryEntryTypeHint::symlink:
            kind = "symlink";
            break;
        case DirectoryEntryTypeHint::other:
            kind = "other";
            break;
        case DirectoryEntryTypeHint::unknown:
            break;
        }

        if (!vix::print(kind, entry->path().display()))
        {
            return 1;
        }
    }

    auto closed = directory.close();
    if (!closed)
    {
        return 1;
    }

    return 0;
}
```

```console
$ mkdir entries
$ printf sample > entries/notes.txt
$ vix main.cpp
file entries/notes.txt
```

`vix::print()` separates the type and path with one space. With several entries, order is not guaranteed, and type hints depend on the native filesystem. The program does not descend into subdirectories.

### Directory entries {#directories--directory-entries}

A `DirectoryEntry` is a value object declared in `<vix/files/FileInfo.hpp>`. It stores a `Path` and a `DirectoryEntryTypeHint`. Unlike the iterator, it does not own an open directory or file resource. It may be copied or moved and retained after the iterator is closed.

```cpp
[[nodiscard]] const Path &path() const noexcept;
[[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept;
```

The path identifies the discovered entry, rather than only its final name. If a relative directory path was supplied, the entry path is not automatically made absolute. Use `entry.path().filename()` when only the final component is required. The reference returned by `path()` is valid only for the lifetime of the entry; copy the `Path` if it must be retained independently.

#### Type hints {#directories--type-hints}

| Hint | Meaning |
| --- | --- |
| `regular` | Appears to be a regular file. |
| `directory` | Appears to be a directory. |
| `symlink` | Appears to be a symbolic link (also used for Windows reparse points). |
| `other` | Another apparent object type. |
| `unknown` | The provider could not classify the entry. |

On POSIX, the hint is derived from the `d_type` field of the native directory entry. Some filesystems return `DT_UNKNOWN`; this is not an iteration failure. Windows retrieves entry status and checks for reparse points. Its implementation can therefore perform additional filesystem operations while retrieving entries.

Use `info()` when size, modification time or an updated classification is required. Remember that `info()` follows symbolic links, whereas the iterator may report the link itself as a hint. The two observations can legitimately differ. An updated metadata lookup still does not guarantee that the entry remains unchanged before a later operation. See [Metadata](/docs/domains/files/#metadata).

#### Native filenames {#directories--native-filenames}

The POSIX provider preserves native filename bytes when constructing an entry path, even if the name cannot be represented as valid UTF-8. Such a path can still be used with Files operations. `to_utf8()` may fail, while `display()` provides a diagnostic representation. Do not reconstruct a path from its display text.

The Windows provider converts native entry paths to UTF-8. If this conversion cannot represent an entry, `next()` can return `errors::path_not_utf8` instead of returning that entry. See [Paths](/docs/domains/files/#paths) for the encoding rules.

### Ending a traversal {#directories--ending-a-traversal}

Reaching the end does not close the public iterator. Call `close()` to release the traversal explicitly, or allow the destructor to release the remaining resources at scope exit. Explicit closure is useful when closing failures matter or when the iterator would otherwise remain alive for a long time.

On POSIX, the first `close()` invokes `closedir()` and records a native closing error if one occurs. Repeated closure of a valid iterator returns the recorded error or succeeds if there was none. The Windows provider releases its underlying standard library iterator but does not explicitly expose native closing errors; the public closure contract is not fully implemented on that provider in the current source.

`DirectoryIterator` cannot be default-constructed, copied or move-assigned. Move construction transfers its state. Calling `next()` on a closed or moved-from iterator, or calling `close()` on a moved-from iterator, violates the contract and terminates the process. Use `is_open()` to observe whether the iterator retains an open traversal. See [Resource ownership](/docs/domains/files/#resource-ownership).

If `next()` fails, do not interpret the failure as the end of the directory. The API does not promise that retrying will resume at the same entry or recover the failed traversal. In particular, the Windows implementation advances its native iterator before returning a successfully converted entry; an advancement failure returns an error rather than that entry. The example above stops on the first failure and lets the destructor release the remaining resources.

### Traversing a changing directory {#directories--traversing-a-changing-directory}

A directory iterator does not provide a snapshot. Entries may appear, disappear or change while the directory is open. Files does not guarantee that concurrent additions will be observed or that previously returned paths will remain valid. A traversal that requires a consistent inventory needs external coordination or filesystem-specific facilities.

The public contract rejects a final symbolic link as the directory passed to `iterate()`. Both providers inspect the path before opening the native traversal, and Windows also checks for reparse points. These checks are not an atomic validation of the opened directory. The current implementation does not reliably enforce the final-link restriction under all path forms and concurrent changes. Do not use directory iteration as a security boundary.

If recursive traversal is required, the application must implement it separately. It must decide how to handle links, missing entries, failures and traversal depth. `DirectoryIterator` supplies no recursive walk, filtering, sorting, cycle detection or automatic containment policy. In particular, type hints alone are insufficient to establish that recursion is safe.

### Resource use {#directories--resource-use}

The iterator does not build a vector containing every entry before returning results. Processing and discarding each entry allows an application to traverse a large directory without retaining all of its names. There are nevertheless allocations for the iterator state, native traversal and paths. A path's storage depends on its length, and retaining entries or sorting them increases application memory use.

Native enumeration may buffer entries internally. Opening a directory consumes native resources, and retrieving an entry may block. Files provides no cancellation, deadline, maximum-entry count or memory budget for a traversal. On POSIX, exhaustion of available file descriptors may be reported as `errors::resource_exhausted`. Allocation failures governed by Vix Standard are not recoverable operational errors.

Applications with a bounded resource budget should limit retained entries, close iterators promptly and define their own limits for traversal depth and work. These limits are especially important when implementing a recursive walk that holds several directory iterators open at once.

For native failure handling and error identities, see [Error handling](/docs/domains/files/#error-handling). For the separate operations that remove directories, see [Removing files and directories](/docs/domains/files/#removing).

### Source code {#directories--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares directory creation and iteration.
- [DirectoryIterator.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp) declares traversal ownership and operations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement the platform providers.

### Related documentation {#directories--related-documentation}

- [DirectoryIterator](/docs/reference/files/types/directoryiterator/) gives the member contracts.
- [Metadata](/docs/domains/files/#metadata) explains type hints and later status queries.
