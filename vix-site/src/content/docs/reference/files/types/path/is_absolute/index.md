# vix::files::Path::is_absolute

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
[[nodiscard]] bool is_absolute() const noexcept;
```

Checks whether the path is absolute.

true if the path is absolute according to the platform's path rules.

POSIX paths beginning with '/' are absolute.

Windows also recognizes supported drive-rooted paths and paths beginning with a separator.

This is a lexical classification, not an existence or security check. The current Windows provider returns `true` for a path beginning with `/` or `\`, even if no drive name is present; it also recognizes a drive letter followed by `:` and a separator. Do not equate this result with a canonical, fully qualified Windows path.

## Example

Given a `Path path`:

```cpp
if (path.is_absolute())
{
    // Apply the application's absolute-path policy.
}
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L256)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L173)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L226)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
