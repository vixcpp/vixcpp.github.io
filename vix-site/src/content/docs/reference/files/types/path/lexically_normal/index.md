# vix::files::Path::lexically_normal

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] Path lexically_normal() const;
```

Returns a lexically normalized path.

A new Path with normalized components.

Lexical normalization simplifies path spelling, including redundant separators and "." or ".." components where applicable.

The original Path remains unchanged.

Normalization does not access the filesystem or resolve symbolic links.

A normalized path is not necessarily safe for use within a restricted directory.

The returned `Path` owns its representation; the original remains unchanged. POSIX and Windows providers use different lexical rules, and neither checks symbolic links or filesystem object identity. In particular, treating a normalized string as a containment proof is unsafe when the namespace can change.

## Example

Given a `Path path`:

```cpp
vix::files::Path normalized = path.lexically_normal();
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L304)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L175)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L236)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
