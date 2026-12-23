# vix::files::operator==

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
friend bool operator==(const Path &, const Path &) noexcept;
```

Compares two paths for equality.

`left`: First path. `right`: Second path.

true if their stored path representations are equal, false otherwise.

Equality is lexical and does not establish whether two paths refer to the same filesystem object.

Equivalent spellings, symbolic links, or filesystem case rules are not resolved by this comparison.

The current providers compare their stored path representations byte for byte. The call performs no filesystem query. Two paths can compare unequal yet name the same object, or compare equal while the object at that name changes over time.

## Example

Given two `Path` values:

```cpp
bool same_spelling = (left == right);
```

Use a filesystem-aware operation when object identity matters; lexical equality is insufficient.

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L451)
- [FilesPosix.cpp: POSIX comparison](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L157)
- [FilesWindows.cpp: Windows comparison](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L209)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
