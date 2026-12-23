# vix::files::Path::is_relative

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool is_relative() const noexcept;
```

Checks whether the path is relative.

true if the path is not absolute.

An empty path is considered relative.

The method is the logical complement of [`is_absolute()`](/docs/reference/files/types/path/is_absolute/) in the current providers. It is a lexical test; it does not resolve the process working directory or establish containment. A relative path containing `..` can escape a base directory after joining.

## Example

Given a `Path path`:

```cpp
if (path.is_relative())
{
    // Check any additional path policy before using this value.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L268)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L174)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L235)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
