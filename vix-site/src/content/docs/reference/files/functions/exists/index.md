# vix::files::exists

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<bool> exists(
    const Path &path);
```

Returns a successful `true` or `false` observation, or an error if the check fails. Follows symbolic links; a dangling link may report `false`. See [Metadata](/docs/domains/files/metadata/).

## Parameters

- `path`: Path to examine.

## Return

`true` if the target exists, `false` if it does not exist, or an `Error` if the check fails. The POSIX provider also returns `false` when an intermediate component is not a directory. On Windows, `std::filesystem::exists` supplies the observation and errors are translated by the provider.

The call is synchronous and borrows `path` until it returns. The result is an observation at one point in time. It neither reserves the path nor makes a subsequent open, creation, or removal succeed; use the result of that operation for its own error handling.

## Example

Distinguish absence from a failed existence check:

```cpp
auto found = vix::files::exists(path);

if (!found)
{
    // Handle found.error() as an observation failure.
}
else if (!found.value())
{
    // The target was not found by this check.
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp#L399)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L327)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L394)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata](/docs/domains/files/metadata/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
