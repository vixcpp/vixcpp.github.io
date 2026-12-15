# vix::files::operator!=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
friend bool operator!=(const Path &, const Path &) noexcept;
```

Compares two paths for inequality.

`left`: First path. `right`: Second path.

true if the stored path representations differ, false otherwise.

The implementation returns the negation of lexical [`operator==`](/docs/reference/files/types/path/equality/). It performs no filesystem lookup. Unequal spellings can still refer to one object, and equal spellings do not reserve that object.

## Example

Given two `Path` values:

```cpp
bool different_spelling = (left != right);
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L464)
- [FilesPosix.cpp: POSIX comparison](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L158)
- [FilesWindows.cpp: Windows comparison](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L210)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
