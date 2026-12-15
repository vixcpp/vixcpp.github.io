# vix::files::Path::from_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
```

Creates a path from UTF-8 text.

`value`: UTF-8 encoded path string.

A Path on success, or an Error if the supplied path cannot be accepted.

The input must contain valid UTF-8 and must not contain embedded NUL characters.

On Windows, the path must also be convertible to the native Windows path representation.

An empty string is accepted.

This function does not check whether the path exists.

## Source code

- [Path.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L170)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
- [`vix::Result`](/docs/standard/results-errors/)
