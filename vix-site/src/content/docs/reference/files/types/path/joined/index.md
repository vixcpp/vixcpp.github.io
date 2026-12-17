# vix::files::Path::joined

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] Path joined(const Path &relative) const;
```

Joins this path with a relative path.

`relative`: Relative path to append.

A new Path containing the joined path.

The supplied path must be relative.

Passing an absolute path violates the contract and terminates the process.

Joining a relative path containing ".." does not guarantee containment within the base directory.

This function does not verify that the resulting path exists.

The call borrows `relative` only until it returns and produces an owned `Path`. Joining follows the current provider's lexical path rules. On Windows, being classified as relative does not necessarily mean that the input is a plain filename component; inspect the resulting value if exact root or drive behavior matters. Neither the base nor the resulting path is opened or reserved.

## Example

Given a `Path base` and a `Path child` known to be relative:

```cpp
vix::files::Path combined = base.joined(child);
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L345)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L205)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L243)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
