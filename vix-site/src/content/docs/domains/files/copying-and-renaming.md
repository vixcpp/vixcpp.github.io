## Copying and renaming {#copying-and-renaming}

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

> **Vix 3.0.1:** `copy_file()` rejects source and destination aliases and stages transferred bytes before publishing the destination. A failed transfer leaves an existing destination in place. Concurrent namespace changes and crash durability still require an application policy.

### Copying a file {#copying-and-renaming--copying-a-file}

The source must resolve to a regular file. The destination's parent directory must already exist; `copy_file()` does not create missing directories. The function copies bytes without interpreting their encoding or format, so the same operation can be used for text and binary files.

`CopyOptions` determines how the destination is opened. It has no default constructor, and `copy_file()` has no default options argument.

| Policy | Destination absent | Destination exists as a writable regular file |
| --- | --- | --- |
| `CopyOptions::create_new()` | Creates a file. | Fails without replacing it. |
| `CopyOptions::replace_existing()` | Fails. | Stages a copy, then replaces the destination. |
| `CopyOptions::create_or_replace()` | Creates a file. | Stages a copy, then replaces the destination. |

The table describes the requested policies for distinct source and destination objects under normal filesystem conditions. Permissions, filesystem restrictions and I/O failures may prevent the operation from completing. Check the identity and failure behavior below before choosing a replacement policy.

The selected policy can be inspected through `CopyOptions::destination_policy()`, which returns a `DestinationPolicy`. These policies select whether the destination must be absent, present, or either; the provider stages a new file before publication.

Prefer `create_new()` when the destination must not already exist. Exclusive publication is requested through native filesystem operations. Checking `exists()` first and then using `create_or_replace()` is not equivalent: the destination may appear between the check and the copy.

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

#### What is copied {#copying-and-renaming--what-is-copied}

`copy_file()` is a content-copy operation, not a filesystem cloning or backup interface. It does not explicitly copy the source's ownership, permissions, timestamps, ACLs or extended attributes. A new destination receives its attributes according to the native creation rules. Replacing an existing regular file publishes a staged object; it does not preserve the original destination object or explicitly copy source metadata.

The POSIX and Windows implementations currently transfer data using a 64 KiB buffer. Each block is written completely before another block is read. The implementation handles partial writes internally and does not need to allocate a buffer large enough to hold the entire source. The buffer size is an implementation detail, not a configurable option or a total memory budget.

There is no `ReadLimit` parameter for `copy_file()`. The operation reads until end-of-file or failure. If an application must enforce a maximum transfer size or process the contents during copying, use the incremental operations described in [Streaming I/O](/docs/domains/files/#streaming-io).

Sparse regions are read as bytes. The current implementation does not explicitly preserve the sparse layout, so a copy of a sparse file may require considerably more physical storage than the source.

#### File identity and symbolic links {#copying-and-renaming--file-identity-and-symbolic-links}

A source path and a destination path are not necessarily names for different filesystem objects. Hard links can refer to the same underlying file, and different path representations may resolve to the same object. Comparing two `Path` values or their lexical normalizations does not establish that the objects are distinct.

The source of a copy may be a symbolic link to a regular file. The public contract rejects a symbolic link at the final destination component; the Windows implementation also checks for reparse points there. This is not a guarantee that the entire path is free of links, nor does it establish a filesystem security boundary.

Vix 3.0.1 compares the source and destination filesystem identities before transfer and again before publication. A same-object destination, including a hard-link alias, is rejected with `errors::copy_failed`. For example, if `original.txt` and `alias.txt` are hard links to one inode, `copy_file(original, alias, CopyOptions::replace_existing())` fails and the shared file remains intact. This behavior is covered by a test using disposable files. Separate checks cannot make concurrent namespace changes impossible; restrict operations to application-controlled paths. See [Security considerations](/docs/domains/files/#security) and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations).

### Copy failures and cleanup {#copying-and-renaming--copy-failures-and-cleanup}

A successful copy means the transfer reached end-of-file, all read bytes were written, and both explicit closes succeeded. The implementation does not explicitly call `File::flush()` before closing the destination. Success does not imply power-loss durability or a consistent snapshot of a source that was being modified concurrently.

Vix 3.0.1 writes the copy to a new staging file in the destination directory. A read, write or close failure removes that staging file where possible and leaves a pre-existing destination unchanged. Publication changes the destination name only after transfer and close succeed. This is not a universal atomicity or crash-durability guarantee.

If staging cleanup fails, `errors::cleanup_failed` retains the earlier transfer or close error as its cause. The staging path may remain for the application to inspect. Errors before staging begins are returned directly.

The operation removes only its own staging path during failure cleanup. Concurrent changes to source or destination names can still race with the operation, so applications handling untrusted paths need an independent containment policy.

A copy can fail with an identity such as `errors::not_found`, `errors::already_exists`, `errors::permission_denied`, `errors::not_a_file`, `errors::no_space` or `errors::cleanup_failed`. These are examples, not an exhaustive list. Inspect the returned identity instead of assuming every failure is `errors::copy_failed`.

Do not retry a failed replacement copy on the assumption that nothing has changed. Recovery depends on the application's knowledge of the destination and the failure. See [Error handling](/docs/domains/files/#error-handling) for the distinction between error identities, messages and causes.

### Renaming an entry {#copying-and-renaming--renaming-an-entry}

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

#### Moving across filesystems {#copying-and-renaming--moving-across-filesystems}

The source and destination must be on the same filesystem. The POSIX provider translates `EXDEV` to `errors::not_same_filesystem`; the Windows provider maps `ERROR_NOT_SAME_DEVICE` to the same identity. Neither provider requests a copy-based fallback.

An application that needs to move content across filesystems must define a separate workflow. Copying and subsequently removing the source are two distinct operations: if removal fails, both names may remain, and if copying fails, the source must not be removed as if the copy had succeeded. Metadata preservation and durability require their own policies. The copy operation still does not make the combined copy-and-remove workflow atomic.

#### Renaming and open files {#copying-and-renaming--renaming-and-open-files}

On POSIX, `rename_replace()` calls `rename()`. On Windows it calls `MoveFileExW()` with `MOVEFILE_REPLACE_EXISTING` and `MOVEFILE_WRITE_THROUGH`. Those flags request native behavior; they do not establish a universal atomic or durable replacement contract for Vix.

On Linux, an already open `File` can continue accessing the original filesystem object after its name has been replaced. A subsequent open through the destination path can access a different object. A rename is therefore not an instruction to change what existing `File` instances refer to. Other platforms may impose different sharing and rename restrictions.

There are also native cases where a successful rename does not remove the source name, such as the POSIX no-op when both names already refer to the same object. Applications should not generalize the postconditions of a rename between distinct entries to all possible path pairs.

### Atomicity and durability {#copying-and-renaming--atomicity-and-durability}

An atomic namespace update, atomic data transfer and persistence after a system crash are separate properties. A native rename on a filesystem that supports atomic replacement can change the visible destination name without exposing intermediate copied contents. `rename_replace()` does not promise this property uniformly across all supported platforms and filesystems.

Writing a staging file and renaming it can be one part of an application-specific update protocol. The application must also establish appropriate staging-file ownership, synchronization, failure recovery and platform assumptions. Files does not expose a complete transaction or directory synchronization interface. Neither the successful completion of a copy nor the successful completion of a rename establishes that an update will survive an immediate power failure.

For the behavior of file synchronization, see [Writing files](/docs/domains/files/#writing-files). For changes made by other processes during these operations, see [Concurrency and consistency](/docs/domains/files/#concurrency-and-consistency).

### Source code {#copying-and-renaming--source-code}

- [Files.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp) declares `copy_file()` and `rename_replace()`.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) implements these operations on POSIX.
- [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implements them on Windows.

### Related documentation {#copying-and-renaming--related-documentation}

- [Copy options](/docs/reference/files/types/copyoptions/) and [rename options](/docs/reference/files/types/renameoptions/) define the policies.
- [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) records the remaining contract boundaries.
