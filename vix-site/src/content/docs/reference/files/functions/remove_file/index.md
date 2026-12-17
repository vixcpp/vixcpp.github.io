# vix::files::remove_file

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_file(
    const Path &path);
```

Removes a non-directory entry. The intended contract removes a final symbolic link itself rather than its target. There is no rollback.

## Parameters

- `path`: Path of the entry to remove.

## Return

Success when removal completes, or an Error if removal fails.

The call is synchronous and borrows `path` until it returns. POSIX checks with `lstat` and removes the final entry with `unlink`; Windows inspects the final entry with `symlink_status` before `std::filesystem::remove`. Both reject a directory. The separate inspection and removal steps can race with other namespace changes; coordinate access to paths when the exact removed object matters. Success does not imply secure erasure or crash durability.

## Example

Check removal of an application-controlled file:

```cpp
auto removed = vix::files::remove_file(path);

if (!removed)
{
    // Handle the failure without assuming the path is still unchanged.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L542)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L420)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L481)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
