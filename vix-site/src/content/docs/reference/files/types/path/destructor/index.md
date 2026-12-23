# vix::files::Path::~Path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
~Path() = default;
```

Destroys the owned path representation. A `Path` owns no open filesystem handle, so destruction does not remove an entry or wait for filesystem work. Destruction requires exclusive access to this object; operations that borrow it must have returned first.

## Example

Copy a value when it must outlive another path object:

```cpp
vix::files::Path saved{path};
```

The copy remains usable after `path` is destroyed.

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L135)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
