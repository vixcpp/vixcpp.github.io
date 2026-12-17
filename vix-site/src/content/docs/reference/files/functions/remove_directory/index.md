# vix::files::remove_directory

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_directory(
    const Path &path);
```

Removes an empty directory. Does not recursively remove contents.

## Parameters

- `path`: Directory path to remove.

## Return

Success when removal completes, or an Error if removal fails.

The call is synchronous and borrows `path` until it returns. POSIX uses `rmdir`; Windows checks the final entry before removing it. A non-empty directory normally fails. Neither provider gives a general guarantee that an earlier path check remains valid when removal begins. The operation removes one directory entry, not its contents, and does not provide secure erasure or crash durability.

## Example

Remove one empty directory and inspect the result:

```cpp
auto removed = vix::files::remove_directory(path);

if (!removed)
{
    // The directory may be non-empty, absent, or inaccessible.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L571)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L428)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L491)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
