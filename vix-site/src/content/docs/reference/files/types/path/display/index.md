# vix::files::Path::display

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::string display() const;
```

Returns a printable representation of the path.

A string suitable for diagnostic display.

Bytes outside printable ASCII are represented using hexadecimal escape sequences.

This allows native path contents to be displayed without requiring valid UTF-8.

The display representation is not intended for reconstructing a path or performing filesystem operations.

Use to_utf8() when actual UTF-8 path text is needed.

The returned `std::string` owns its bytes. This operation does not query the filesystem. Its escaped representation is for diagnostics; do not pass it back to `from_utf8()` as if it identified the same path.

## Example

Given a `Path path`:

```cpp
std::string label = path.display();
```

Include `<string>` for this fragment.

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Path.hpp#L228)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L171)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L224)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
