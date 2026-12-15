# vix::files::remove_tree

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> remove_tree(
    const Path &path,
    RemoveTreeOptions options);
```

Recursively removes a tree, subject to the missing-root policy. Failure may leave partial removal. **Known defect:** the implementation does not reliably enforce its final-symbolic-link contract. Do not use it as a security boundary or for critical recursive deletion until corrected. See [Removing files and directories](/docs/domains/files/removing/).

The POSIX implementation traverses recursively by path. It does not hold directory capabilities for the whole traversal, and partial removal is possible. Its current `readdir()` error check may observe stale `errno`; a successful traversal can be reported as failed after entries were removed. Constrain the target to application-controlled storage.

## Parameters

- `path`: Root path to remove.
- `options`: Policy for handling a missing target.

## Return

Success when removal completes, or an Error if removal fails.

The call is synchronous and borrows `path` until it returns. `RemoveTreeOptions` is passed by value. `ignore_missing()` treats an absent root as success; it does not suppress errors encountered after traversal begins. Neither provider gives a transaction or rollback. The current Windows provider removes a final reparse point itself; the current POSIX provider uses path-based recursion and has the limitations described above. The return value must be checked before assuming all entries were removed.

## Example

Apply recursive removal only to an application-controlled path:

```cpp
auto removed = vix::files::remove_tree(
    path,
    vix::files::RemoveTreeOptions::require_existing());

if (!removed)
{
    // Inspect what remains before retrying or reporting completion.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp#L613)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L460)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L504)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`Path`](/docs/reference/files/types/path/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`vix::Result`](/docs/standard/results-errors/)
