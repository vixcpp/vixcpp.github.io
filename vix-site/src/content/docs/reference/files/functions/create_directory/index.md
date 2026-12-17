# vix::files::create_directory

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<void> create_directory(
    const Path &path);
```

Creates the final directory component. Parents must already exist, and an existing target is an error.

## Parameters

- `path`: Directory path to create.

## Return

Success when creation completes, or an Error if creation fails.

The call is synchronous and borrows `path` until it returns. It does not create missing parents. Native permissions, filesystem state, and concurrent namespace changes can affect the result. A successful call does not provide a crash-durability guarantee for the new directory entry.

## Example

Check the result before using the new directory:

```cpp
auto created = vix::files::create_directory(path);

if (!created)
{
    // An existing entry or missing parent is one possible cause.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L429)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L335)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L401)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
