# vix::files::Path::to_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] vix::Result<std::string> to_utf8() const;
```

Converts the path to UTF-8 text.

The path as a UTF-8 string, or an Error when lossless conversion is unavailable.

This operation is intended for obtaining a valid UTF-8 representation of the path.

A path obtained from the filesystem may contain native names that cannot be represented as UTF-8.

The returned string owns its text and can outlive the `Path`. This call does not query the filesystem; it converts the stored representation. When conversion is impossible, the current providers report [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/). [`display()`](/docs/reference/files/types/path/display/) provides diagnostic text but is not a round-trip substitute.

## Example

Given a `Path path`:

```cpp
auto text = path.to_utf8();

if (text)
{
    std::string name = text.take();
    // Use the valid UTF-8 text.
}
```

Include `<string>` for this fragment.

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L198)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L166)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L219)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`vix::Result`](/docs/standard/results-errors/)
