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

## Source code

- [Path.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Path.hpp#L451)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
