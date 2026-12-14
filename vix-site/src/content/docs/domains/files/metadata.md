# Metadata

Use `info()` to inspect a filesystem object without opening it for reading or writing. It returns the object's type, its size when available, and its last modification time when available. Use `exists()` when the only information required is whether a target can be found.

Both functions operate on a `Path`. They follow symbolic links and describe the target rather than the link itself. Neither function keeps the target open or prevents another process from changing it.

```cpp
#include <vix/files/Files.hpp>
```

The functions are declared in `vix::files`:

```cpp
[[nodiscard]] vix::Result<FileInfo> info(const Path &path);
[[nodiscard]] vix::Result<bool> exists(const Path &path);
```

## Inspecting a filesystem object

`info()` returns a `FileInfo` on success. The object stores the observed metadata by value; it does not own a native descriptor and has no operation to refresh its contents. To obtain another observation, call `info()` again.

The accessors are declared in `<vix/files/FileInfo.hpp>`:

```cpp
[[nodiscard]] FileType type() const noexcept;
[[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept;
[[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept;
```

The references returned by `size()` and `last_modified()` must not outlive the `FileInfo` object. Copy the optional value if it needs to be retained separately. An absent optional denotes unavailable metadata, not an unsuccessful `Result`.

`FileType` has three values:

| Value | Meaning |
| --- | --- |
| `FileType::regular` | A regular file. |
| `FileType::directory` | A directory. |
| `FileType::other` | Another filesystem object type. |

For example, a FIFO on a POSIX system is classified as `other`. The classification does not distinguish all native object types. There is no `FileType::symlink`: `info()` follows links when retrieving metadata.

The following program prints the metadata of a path supplied on the command line. It handles missing metadata independently of a failed lookup and does not modify the filesystem.

```cpp
#include <vix/files/Files.hpp>

#include <iostream>

int main(int argc, char *argv[])
{
    using namespace vix::files;

    if (argc != 2)
    {
        std::cerr << "Usage: inspect <path>\n";
        return 1;
    }

    auto path = Path::from_utf8(argv[1]);
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto result = info(path.value());
    if (!result)
    {
        std::cerr << result.error().message() << '\n';
        return 1;
    }

    const auto &metadata = result.value();
    switch (metadata.type())
    {
    case FileType::regular:
        std::cout << "Type: regular file\n";
        break;
    case FileType::directory:
        std::cout << "Type: directory\n";
        break;
    case FileType::other:
        std::cout << "Type: other\n";
        break;
    }

    if (metadata.size())
        std::cout << "Size: " << *metadata.size() << " bytes\n";
    else
        std::cout << "Size: unavailable\n";

    if (metadata.last_modified())
        std::cout << "Modified (Unix ns): "
                  << metadata.last_modified()->unix_nanosecond_count() << '\n';
    else
        std::cout << "Modified: unavailable\n";

    return 0;
}
```

Run the program with a regular file or directory as its argument. For a regular file containing five bytes, its first two output lines are:

```text
Type: regular file
Size: 5 bytes
```

The modification timestamp depends on the file. For a directory, the current providers return `FileType::directory` with no size. See [Getting started](/docs/domains/files/getting-started/) for building a program against Files.

## File size

The size of a regular file is expressed in bytes as an unsigned 64-bit integer. An empty regular file can have a present size of zero. This is different from `std::nullopt`, which means a size was not obtained. In the current POSIX and Windows providers, directory sizes are not returned; do not interpret a missing directory size as the sum of its contents or as evidence that it is empty.

The reported size is the logical length of a file, not its physical disk usage. A sparse file may have a large logical length while occupying relatively few storage blocks. Files does not expose block allocation information or recursive directory sizes.

A size obtained through `info()` can be useful for reporting or for rejecting input that is already larger than an application limit. It cannot replace a `ReadLimit`: a file may grow after the metadata lookup, or the path may be replaced with another file before the read starts. Pass the intended limit to `read_all()` or `read_utf8()` even if the observed size was acceptable. See [Reading files](/docs/domains/files/reading-files/).

The size also differs from the position of an open `File`. A successful seek beyond the current end does not extend the file until a subsequent write does so. See [File positioning](/docs/domains/files/file-positioning/).

## Modification time

`last_modified()` returns an optional `vix::WallInstant`, defined by Vix Standard in `<vix/WallInstant.hpp>`. It represents wall-clock time using signed 64-bit nanoseconds relative to the Unix epoch. Negative values denote instants before the epoch. A present timestamp of zero is a valid instant, not a marker for missing metadata.

Use `unix_nanosecond_count()` to obtain the numeric timestamp or `to_chrono()` to obtain a `std::chrono::sys_time<std::chrono::nanoseconds>`. The nanosecond representation does not imply that the underlying filesystem records timestamps at nanosecond precision. The representable interval is finite (approximately 1677 to 2262).

Modification times may be useful for deciding whether to inspect or rebuild an artifact. They are not a reliable proof of content identity. Two different versions of a file can have the same timestamp, and timestamps may be set independently of the file contents. A build tool that requires stronger change detection needs additional application-level information, such as a content digest. Files does not calculate that digest.

`WallInstant` values can be compared directly. The following program reports whether a source file has a later recorded modification time than an output file. It refuses to make the comparison when either object is not a regular file or either timestamp is missing.

```cpp
#include <vix/files/Files.hpp>

#include <iostream>

int main(int argc, char *argv[])
{
    using namespace vix::files;

    if (argc != 3)
    {
        std::cerr << "Usage: compare-times <source> <output>\n";
        return 1;
    }

    auto source = Path::from_utf8(argv[1]);
    auto output = Path::from_utf8(argv[2]);
    if (!source || !output)
    {
        std::cerr << "Invalid path\n";
        return 1;
    }

    auto source_info = info(source.value());
    if (!source_info)
    {
        std::cerr << source_info.error().message() << '\n';
        return 1;
    }

    auto output_info = info(output.value());
    if (!output_info)
    {
        std::cerr << output_info.error().message() << '\n';
        return 1;
    }

    const auto &a = source_info.value();
    const auto &b = output_info.value();
    if (a.type() != FileType::regular || b.type() != FileType::regular ||
        !a.last_modified() || !b.last_modified())
    {
        std::cerr << "Cannot compare regular-file modification times\n";
        return 1;
    }

    if (*a.last_modified() > *b.last_modified())
        std::cout << "Source has a later modification time\n";
    else
        std::cout << "Source has no later modification time\n";

    return 0;
}
```

The program compares two observations, not the current contents of the files. Equal timestamps do not establish that no rebuild is needed. It also does not handle missing outputs as a rebuild decision; such a decision belongs to the build tool.

Wall-clock time is not monotonic and must not be used to measure elapsed execution time or enforce deadlines. Arithmetic on `WallInstant` has representability limits; use `try_add()` and `try_subtract()` for duration adjustments when an unrepresentable result must be handled rather than terminating the process.

## Checking existence

`exists()` has three outcomes. A successful result containing `true` means the target was found, while a successful result containing `false` means the target was not found. A failed result indicates that the lookup could not be completed. In particular, a permission error must not be treated as evidence that a file is absent.

```cpp
auto present = vix::files::exists(path);
if (!present)
{
    // Handle present.error().
}
else if (present.value())
{
    // The target was found.
}
else
{
    // The target was not found.
}
```

Here `path` is an existing `vix::files::Path` value. Testing `if (present)` alone tests the success of the lookup, not the existence of the target.

On POSIX, the implementation calls `stat()` and returns `false` for `ENOENT` or `ENOTDIR`. Other failures go through the native error mapping. The Windows provider uses `std::filesystem::exists()` with an error code. The exact translation of lookup failures depends on the provider.

A dangling symbolic link can therefore produce `false` even when the link itself is present. Neither `exists()` nor `info()` provides a no-follow option for inspecting the link itself. To create a file only when it does not already exist, use `OpenOptions::create_new()` or `WriteOptions::create_new()` rather than checking existence and then issuing a separate creation request.

## Directory entry hints

During directory traversal, `DirectoryEntry::type_hint()` may provide a lightweight classification without a separate metadata lookup. Its type is `DirectoryEntryTypeHint`, not `FileType`.

The hint has the values `regular`, `directory`, `symlink`, `other` and `unknown`. The last value indicates that the provider could not determine the entry type. A symbolic-link hint describes the entry; a subsequent `info(entry.path())` describes the link's target instead. The two classifications can therefore legitimately differ even when the directory is unchanged.

Use hints for display or preliminary classification. If current target metadata is required, call `info()`, handle its failure, and remember that the resulting information may become outdated too. See [Directories](/docs/domains/files/directories/) for iteration and ownership.

## Consistency and provider differences

The POSIX provider obtains type, size and modification time from a single `stat()` result. The Windows provider queries status, file size (for regular files) and last-write time separately. A failed status or size query is an operational error on Windows; a failed last-write-time query instead produces an absent timestamp. A successful lookup can therefore contain incomplete metadata. The separate queries on Windows also mean that fields need not describe the same state of a concurrently changing path.

On POSIX, the current timestamp conversion checks the seconds component against the range of signed 64-bit nanoseconds, but does not fully check the final addition of the fractional nanoseconds. Extreme native timestamps are not reliably handled at the representation boundaries. The Windows conversion estimates the relationship between the filesystem clock and the system clock using separate clock readings; exact conversion and range handling have not been established for that provider. Do not rely on exact boundary behavior or nanosecond agreement across platforms in the current implementation.

Neither provider offers an immutable snapshot of a file. In particular, if a path has been renamed or replaced since a `File` was opened, `info(path)` may describe an object other than the one held by that `File`. There is no public descriptor-based metadata query on `File` in the current API.

Metadata queries do not establish authorization, verify content integrity or ensure subsequent operations will succeed. Handle the result of each subsequent operation separately. See [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/) and [Security considerations](/docs/domains/files/security/) for the associated constraints.

Files does not expose ownership identifiers, permission bits, ACLs, creation or access times, extended attributes, native filesystem object identities or physical allocation sizes through `FileInfo`. Applications requiring these fields need additional platform-specific facilities. Availability and failure behavior also depend on filesystem and host capabilities; see [Platform support](/docs/domains/files/platform-support/) and [Error handling](/docs/domains/files/error-handling/).
