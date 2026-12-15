# Copying and renaming

`copy_file()` transfers the contents of a regular file to a destination. `rename_replace()` changes the name or location of an existing filesystem entry using the native rename operation. Although both operations accept a source and a destination path, they have different effects on the filesystem. Copying opens two files and transfers bytes; renaming does not copy the contents of a file.

Both functions are declared in `<vix/files/Files.hpp>` in the `vix::files` namespace.

```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path& source,
    const Path& destination,
    CopyOptions options);

[[nodiscard]] vix::Result<void> rename_replace(
    const Path& source,
    const Path& destination,
    RenameOptions options = RenameOptions::replace());
```

> **Known limitations in the current implementation:** Copying onto the same underlying filesystem object can destroy its contents even when the operation reports success. The POSIX provider can also incorrectly remove a pre-existing destination during cleanup after a failed copy. Do not use replacement copies in data-critical workflows until these defects are corrected. The examples below use distinct files in an isolated working directory and an exclusive creation policy for copying.

## Copying a file

The source must resolve to a regular file. The destination's parent directory must already exist; `copy_file()` does not create missing directories. The function copies bytes without interpreting their encoding or format, so the same operation can be used for text and binary files.

`CopyOptions` determines how the destination is opened. It has no default constructor, and `copy_file()` has no default options argument.

| Policy | Destination absent | Destination exists as a writable regular file |
| --- | --- | --- |
| `CopyOptions::create_new()` | Creates a file. | Fails without replacing it. |
| `CopyOptions::replace_existing()` | Fails. | Opens with truncation and copies the contents. |
| `CopyOptions::create_or_replace()` | Creates a file. | Opens with truncation and copies the contents. |

The table describes the requested policies for distinct source and destination objects under normal filesystem conditions. Permissions, filesystem restrictions and I/O failures may prevent the operation from completing. See the known defects described below before choosing a replacement policy.

The selected policy can be inspected through `CopyOptions::destination_policy()`, which returns a `DestinationPolicy`. Internally, the policies correspond to `OpenOptions::create_new(FileAccess::write)`, `OpenOptions::truncate_existing()` and `OpenOptions::create_or_truncate()`, respectively.

Prefer `create_new()` when the destination must not already exist. The exclusive creation requirement is passed to the native open operation. Checking `exists()` first and then using `create_or_replace()` is not equivalent: the destination may appear between the check and the copy.

The following program creates a binary file and copies it to a new destination. Run it in an empty working directory controlled by the application. Neither creation permits overwriting an existing file.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>

int main()
{
    using namespace vix::files;

    auto source = Path::from_utf8("source.bin");
    auto destination = Path::from_utf8("backup.bin");
    if (!source || !destination)
    {
        return 1;
    }

    const std::array<std::byte, 4> bytes{std::byte{0x41}, std::byte{0x00}, std::byte{0xff},
                                         std::byte{0x42}};

    auto written = write_all(source.value(), bytes, WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto copied = copy_file(source.value(), destination.value(), CopyOptions::create_new());
    if (!copied)
    {
        return 1;
    }

    auto content = read_all(destination.value(), ReadLimit{1024});
    if (!content)
    {
        return 1;
    }

    return vix::print("Copied", content.value().size(), "bytes") ? 0 : 1;
}
```

```console
$ vix main.cpp
Copied 4 bytes
```

The source remains present after copying. Both files contain the same four bytes, including the zero byte and the byte that is not valid as standalone UTF-8. A second invocation fails when attempting to create the source again. The example leaves its files in the working directory for inspection.

### What is copied

`copy_file()` is a content-copy operation, not a filesystem cloning or backup interface. It does not explicitly copy the source's ownership, permissions, timestamps, ACLs or extended attributes. A new destination receives its attributes according to the native creation rules. Replacing an existing regular file writes to that file rather than explicitly constructing a new filesystem object with the source's metadata.

The POSIX and Windows implementations currently transfer data using a 64 KiB buffer. Each block is written completely before another block is read. The implementation handles partial writes internally and does not need to allocate a buffer large enough to hold the entire source. The buffer size is an implementation detail, not a configurable option or a total memory budget.

There is no `ReadLimit` parameter for `copy_file()`. The operation reads until end-of-file or failure. If an application must enforce a maximum transfer size or process the contents during copying, use the incremental operations described in [Streaming I/O](/docs/domains/files/streaming-io/).

Sparse regions are read as bytes. The current implementation does not explicitly preserve the sparse layout, so a copy of a sparse file may require considerably more physical storage than the source.

### File identity and symbolic links

A source path and a destination path are not necessarily names for different filesystem objects. Hard links can refer to the same underlying file, and different path representations may resolve to the same object. Comparing two `Path` values or their lexical normalizations does not establish that the objects are distinct.

The source of a copy may be a symbolic link to a regular file. The public contract rejects a symbolic link at the final destination component; the Windows implementation also checks for reparse points there. This is not a guarantee that the entire path is free of links, nor does it establish a filesystem security boundary.

The current providers do not reliably protect the source from a replacement copy onto the same object. This is a known implementation defect, not an intended consequence of the destination policy. Use distinct, application-controlled source and destination objects. Do not rely on lexical comparisons or separate metadata checks as a general remedy. See [Security considerations](/docs/domains/files/security/) and [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/).

## Copy failures and cleanup

A successful copy means the transfer reached end-of-file, all read bytes were written, and both explicit closes succeeded. The implementation does not explicitly call `File::flush()` before closing the destination. Success does not imply power-loss durability or a consistent snapshot of a source that was being modified concurrently.

Copying is not atomic. An existing destination opened under a replacement policy can be truncated before the first transfer completes. If a read, write or close fails, the old contents are not restored. The destination may contain partial data or even be empty.

For a newly created destination, the intended behavior after a transfer or close failure is to attempt removal of that destination. If cleanup succeeds, the original error is returned. If cleanup itself reports a failure, the operation returns `errors::cleanup_failed` with the original transfer or close error as its cause. Errors occurring during destination opening are returned directly; the transfer cleanup is not a general rollback for every possible failure.

The POSIX provider currently has a defect in its classification of newly created destinations under `create_or_replace()`. Consequently, cleanup can remove a pre-existing file. Both providers also depend on path observations that can become outdated when the filesystem is modified concurrently. Do not assume that a failed copy leaves an existing destination intact or that cleanup is always confined to the object created by the operation.

A copy can fail with an identity such as `errors::not_found`, `errors::already_exists`, `errors::permission_denied`, `errors::not_a_file`, `errors::no_space` or `errors::cleanup_failed`. These are examples, not an exhaustive list. Inspect the returned identity instead of assuming every failure is `errors::copy_failed`.

Do not retry a failed replacement copy on the assumption that nothing has changed. Recovery depends on the application's knowledge of the destination and the failure. See [Error handling](/docs/domains/files/error-handling/) for the distinction between error identities, messages and causes.

## Renaming an entry

`rename_replace()` requests a native rename with replacement semantics. The only currently exposed rename policy is `RenameOptions::replace()`, which is also the default. There is no public rename-if-absent policy.

The source may be a regular file or another filesystem entry accepted by the native operation. The destination need not exist, but its parent must exist. When a destination is present, whether it can be replaced depends on the types of the entries, permissions, sharing rules and filesystem restrictions. In particular, do not assume that a non-empty destination directory can be replaced.

The next program creates a temporary file and renames it to `result.txt`. Run it in a new, empty working directory. The rename is permitted to replace an existing `result.txt`.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto staging = Path::from_utf8("result.tmp");
    auto destination = Path::from_utf8("result.txt");
    if (!staging || !destination)
    {
        return 1;
    }

    auto written = write_utf8(staging.value(), "Ready", WriteOptions::create_new());
    if (!written)
    {
        return 1;
    }

    auto renamed = rename_replace(staging.value(), destination.value(), RenameOptions::replace());
    if (!renamed)
    {
        return 1;
    }

    auto content = read_utf8(destination.value(), ReadLimit{1024});
    if (!content)
    {
        return 1;
    }

    return vix::print(content.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
Ready
```

The program prints `Ready`. After a successful rename, `result.tmp` is absent and `result.txt` contains the text. This is an example of native renaming, not a complete crash-safe update protocol.

### Moving across filesystems

The source and destination must be on the same filesystem. The POSIX provider translates `EXDEV` to `errors::not_same_filesystem`; the Windows provider maps `ERROR_NOT_SAME_DEVICE` to the same identity. Neither provider requests a copy-based fallback.

An application that needs to move content across filesystems must define a separate workflow. Copying and subsequently removing the source are two distinct operations: if removal fails, both names may remain, and if copying fails, the source must not be removed as if the copy had succeeded. Metadata preservation and durability require their own policies. The known copy defects also apply to any workflow built on `copy_file()`.

### Renaming and open files

On POSIX, `rename_replace()` calls `rename()`. On Windows it calls `MoveFileExW()` with `MOVEFILE_REPLACE_EXISTING` and `MOVEFILE_WRITE_THROUGH`. Those flags request native behavior; they do not establish a universal atomic or durable replacement contract for Vix.

On Linux, an already open `File` can continue accessing the original filesystem object after its name has been replaced. A subsequent open through the destination path can access a different object. A rename is therefore not an instruction to change what existing `File` instances refer to. Other platforms may impose different sharing and rename restrictions.

There are also native cases where a successful rename does not remove the source name, such as the POSIX no-op when both names already refer to the same object. Applications should not generalize the postconditions of a rename between distinct entries to all possible path pairs.

## Atomicity and durability

An atomic namespace update, atomic data transfer and persistence after a system crash are separate properties. A native rename on a filesystem that supports atomic replacement can change the visible destination name without exposing intermediate copied contents. `rename_replace()` does not promise this property uniformly across all supported platforms and filesystems.

Writing a staging file and renaming it can be one part of an application-specific update protocol. The application must also establish appropriate staging-file ownership, synchronization, failure recovery and platform assumptions. Files does not expose a complete transaction or directory synchronization interface. Neither the successful completion of a copy nor the successful completion of a rename establishes that an update will survive an immediate power failure.

For the behavior of file synchronization, see [Writing files](/docs/domains/files/writing-files/). For changes made by other processes during these operations, see [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/).

## Source code

- [Files.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp) declares `copy_file()` and `rename_replace()`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp) implements these operations on POSIX.
- [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp) implements them on Windows.

## Related documentation

- [Copy options](/docs/reference/files/types/copyoptions/) and [rename options](/docs/reference/files/types/renameoptions/) define the policies.
- [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) records the current integrity defects.
