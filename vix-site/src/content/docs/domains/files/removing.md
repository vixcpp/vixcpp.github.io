## Removing files and directories {#removing}

Files distinguishes three kinds of removal: removing a non-directory entry, removing an empty directory, and recursively removing a tree. Choose the operation according to what the application intends to remove. In particular, use `remove_directory()` when a directory is expected to be empty. Recursive removal is not a substitute for that check.

The three functions are declared in `<vix/files/Files.hpp>` in the `vix::files` namespace.

```cpp
[[nodiscard]] vix::Result<void> remove_file(const Path& path);
[[nodiscard]] vix::Result<void> remove_directory(const Path& path);
[[nodiscard]] vix::Result<void> remove_tree(
    const Path& path, RemoveTreeOptions options);
```

None of these operations provides an undo mechanism. Removed entries are not moved to a recycle bin or trash directory. A failure during recursive removal can leave only part of the original tree in place.

> **Vix 3.0.1:** POSIX recursive traversal uses directory-relative operations, does not descend through symbolic links and rejects filesystem crossings. Removal can still be partial on failure. The path-based API is not a general filesystem sandbox.

### Removing a file {#removing--removing-a-file}

`remove_file()` removes a filesystem entry without traversing directories. Despite its name, the operation is not limited to regular files: the contract permits removal of non-directory entries. The native filesystem determines whether an entry of a particular type can be removed.

A directory is rejected rather than recursively removed. A final symbolic link is intended to be removed as an entry, leaving its target intact. This contract concerns the final entry, not the resolution of all components in the path. The implementation does not provide an atomic identity check between inspecting an entry and removing it.

The operation returns `Result<void>`. An absent file is an operational error, not a successful removal. If absence is acceptable to the application, handle the `errors::not_found` identity explicitly. Do not treat all errors as equivalent to absence: a permission failure or an I/O failure may mean that the entry still exists.

On POSIX, removal uses `unlink()` after inspecting the entry with `lstat()`. On Windows, it uses `std::filesystem::symlink_status()` and `std::filesystem::remove()`. Windows behavior depends on the native filesystem and sharing rules.

### Removing an empty directory {#removing--removing-an-empty-directory}

`remove_directory()` removes a directory without removing its contents. If the directory contains any entries, the operation normally fails. This is useful for cleaning up a workspace that is expected to contain no remaining files, because unexpected contents are not silently discarded.

The POSIX provider calls `rmdir()`. The Windows provider inspects the entry before removing it, rejects symbolic links and reparse points identified at the final entry, and requires a directory. These checks do not establish a security boundary against concurrent changes to the path.

The following program creates a directory and one file, removes the file, then removes the empty directory. Run it in an empty working directory controlled by the application. It stops if the example directory already exists; no pre-existing directory is selected for cleanup.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto directory = Path::from_utf8("removal-example");
    auto file = Path::from_utf8("removal-example/sample.txt");
    if (!directory || !file)
    {
        return 1;
    }

    auto created = create_directory(directory.value());
    if (!created)
    {
        return 1;
    }

    auto written = write_utf8(file.value(), "Sample", WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto removed_file = remove_file(file.value());
    if (!removed_file)
    {
        return 1;
    }

    auto removed_directory = remove_directory(directory.value());
    if (!removed_directory)
    {
        return 1;
    }

    return vix::print("File and directory removed") ? 0 : 1;
}
```

```console
$ vix main.cpp
File and directory removed
```

If any step fails, the program stops with a nonzero status. It does not fall back to recursive removal. Depending on the point of failure, the directory or file created by the program may remain.

### Recursive removal {#removing--recursive-removal}

`remove_tree()` is intended to remove a directory and its descendants. The current providers can also remove a non-directory root, so the function should not be used as a way to verify that a path names a directory.

The caller must supply a `RemoveTreeOptions` value. There is no default constructor and no default options argument.

| Policy | Missing root | Existing root |
| --- | --- | --- |
| `RemoveTreeOptions::require_existing()` | An error is expected. | Attempts removal. |
| `RemoveTreeOptions::ignore_missing()` | Success is expected. | Attempts removal. |

The selected policy is available through `missing_path_policy()`, which returns a `MissingPathPolicy` (`error` or `ignore`). Ignoring a missing root does not suppress unrelated failures, including permission errors or errors during traversal. The POSIX provider applies this policy during its initial inspection of the root. A subsequent disappearance of an entry during removal may still result in an error. Windows uses a different implementation; equivalent behavior under concurrent changes is not established.

The POSIX provider traverses directories recursively and removes their contents before removing the directory itself. The Windows provider delegates ordinary tree removal to `std::filesystem::remove_all()` after inspecting the root. It also has a separate branch for a final symbolic link or reparse point.

The public contract requires that a final symbolic link be removed without traversing its target. The Vix 3.0.1 POSIX provider uses `openat()` and `unlinkat()` relative to open directory descriptors, removes link entries without descending through them, and rejects filesystem crossings. Windows handles a final reparse point separately; nested Windows reparse behavior and concurrent changes require platform-specific review. This is not a general path-containment boundary.

#### An absent root {#removing--an-absent-root}

A cleanup routine may need to accept a workspace that was never created or has already been removed. The missing-root policy expresses that intent directly, rather than requiring a separate `exists()` check.

The following program demonstrates only the missing-root case. Run it in a newly created, empty, isolated working directory, where `unused-workspace` does not exist. It is not an example of safe recursive cleanup of an existing tree.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("unused-workspace");
    if (!path)
    {
        return 1;
    }

    auto result = remove_tree(path.value(), RemoveTreeOptions::ignore_missing());
    if (!result)
    {
        return 1;
    }

    return vix::print("No removal required") ? 0 : 1;
}
```

```console
$ vix main.cpp
No removal required
```

This example establishes only the missing-root policy. Use the stated traversal and partial-removal limits when removing an existing tree.

### Failure and partial removal {#removing--failure-and-partial-removal}

A recursive removal is a sequence of filesystem changes, not a single transaction. If an entry cannot be removed, previously removed entries are not restored. The result contains an error, but it does not include a list of removed entries, a count of remaining entries or a recovery token.

Typical failures include missing paths, insufficient permissions, read-only filesystems, non-empty directories, exhaustion of native resources and I/O errors. Use the identities from `<vix/files/Errors.hpp>` when distinguishing cases matters. The precise identity depends on the provider and the native error. For example, on POSIX, a non-empty directory reported by `rmdir()` as `ENOTEMPTY` falls back to `errors::remove_failed`; there is no dedicated directory-not-empty identity in the current Files error vocabulary.

Vix 3.0.1 clears the native error state before each POSIX enumeration step. A real traversal or removal failure is returned, but previously removed entries are not restored. Inspect the remaining tree before deciding whether to retry.

If recovery is required, inspect the remaining workspace independently after an error and use an application-defined recovery policy. Do not repeat a destructive operation automatically on a path whose identity or contents may have changed. See [Error handling](/docs/domains/files/#error-handling) for the distinction between an operational failure and a contract violation.

### Open files and filesystem entries {#removing--open-files-and-filesystem-entries}

Removing a name is not the same as destroying every reference to the object it names. On POSIX systems, a successfully opened regular file can generally remain accessible through its native descriptor after its directory entry is removed. The storage associated with the object is normally reclaimed only after its remaining references and links are released, subject to filesystem behavior.

A hard link is another name for the same filesystem object. Removing one name does not remove the other names or independently erase the shared contents. On Windows, open handles, sharing modes and filesystem restrictions influence whether removal is permitted and when it takes effect. Do not assume that the observed POSIX behavior is portable to every Windows configuration.

An existing `File` retains its own ownership and closure obligations. Calling a removal function does not close that object. Similarly, a previously obtained `DirectoryEntry` is not a reservation of an entry and may no longer identify a valid path after removal. See [Resource ownership](/docs/domains/files/#resource-ownership) and [Directories](/docs/domains/files/#directories).

### Resource use and execution time {#removing--resource-use-and-execution-time}

Removal is synchronous. It may block while the operating system resolves paths, enumerates directories or updates filesystem metadata. No cancellation, deadline, progress callback or maximum number of removed entries is provided by the API.

On POSIX, recursive removal keeps native directory streams open along the active traversal and uses recursive calls and temporary path storage. The POSIX implementation rejects traversal beyond its internal depth limit of 256; descriptors, memory and execution time still require application-level budgeting. The corresponding resource behavior of the Windows standard library implementation is platform-dependent. Neither provider guarantees bounded execution time or constant total memory consumption for arbitrary trees.

### Safety boundaries {#removing--safety-boundaries}

A path is a name, not an authorization to remove a resource. Neither lexical normalization nor a preceding `info()` or `exists()` call establishes that the object will still be the same when removal occurs. Intermediate links, platform-specific path resolution and changes made by other processes must be accounted for separately. Do not pass untrusted paths directly to destructive operations or use these operations as a sandbox boundary.

Files provides no secure erasure, recycle-bin integration, rollback or crash-recovery mechanism. Vix 3.0.1 enforces a mount-boundary check on POSIX recursive traversal, but the public API does not expose a configurable filesystem policy. A successful removal indicates completion of the requested native operation under its contract; it does not guarantee physical erasure of the data, removal of every other reference or persistence of the metadata change after power loss.

For applications that manage important data, prefer the narrowest applicable removal operation, restrict authority at the operating-system level and maintain an independent recovery policy. See [Security considerations](/docs/domains/files/#security), [Concurrency and consistency](/docs/domains/files/#concurrency-and-consistency) and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations).

### Source code {#removing--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares the three removal operations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement their native behavior.

### Related documentation {#removing--related-documentation}

- [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/) defines the missing-root policy.
- [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) records the remaining limits.
