# vix::files::rename_replace

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> rename_replace(
    const Path &source,
    const Path &destination,
    RenameOptions options = RenameOptions::replace());
```

Requests a native rename with replacement, subject to platform restrictions. Source and destination must be on the same filesystem. There is no implicit copy-and-delete fallback or universal atomicity or durability guarantee. See [Copying and renaming](/docs/domains/files/copying-and-renaming/).

## Parameters

- `source`: Path of the existing entry.
- `destination`: Target path.
- `options`: Rename replacement policy.

## Return

Success when renaming completes, or an Error if renaming fails.

The call is synchronous and borrows both paths until it returns. `RenameOptions` is passed by value; omitting it requests `replace()`. POSIX uses `rename`; Windows uses `MoveFileExW` with replacement and write-through flags. These calls have different filesystem restrictions, and the Windows flag does not establish a portable crash-durability guarantee. A failed result can leave the source and destination in a platform-dependent state; inspect them before retrying.

## Example

The default argument requests replacement:

```cpp
auto renamed = vix::files::rename_replace(source, destination);

if (!renamed)
{
    // Inspect both paths before choosing a recovery action.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L719)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L576)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`Path`](/docs/reference/files/types/path/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
