# vix::files::create_directories

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> create_directories(
    const Path &path);
```

Creates missing directory components and accepts existing directory components. An empty path is rejected. On failure some parents may already have been created.

## Parameters

- `path`: Directory path to create.

## Return

Success when the directory hierarchy exists, or an Error if creation fails.

The call is synchronous and borrows `path` only until it returns. Existing directory components are accepted. An existing non-directory component or inaccessible parent can cause failure. Directory creation follows the platform's filesystem and permission rules; this call does not provide rollback or an atomic hierarchy update. Coordinate with other users of the same namespace when the exact created path matters.

## Example

Create a directory hierarchy and handle partial failure:

```cpp
auto created = vix::files::create_directories(path);

if (!created)
{
    // Some parent directories may already have been created.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L462)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L341)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L408)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
