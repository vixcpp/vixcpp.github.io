# vix::files::Path::filename

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] std::optional<Path> filename() const;
```

Returns the filename portion of the path.

The final filename component, or std::nullopt if none is available.

The filename is returned as a Path, not as a string.

Use to_utf8() to obtain UTF-8 text.

## Source code

- [Path.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L400)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
