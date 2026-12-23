# vix::files::Path::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
Path &operator=(const Path &);

Path &operator=(Path &&) noexcept;
```

Copy assignment replaces the stored path representation with an independent copy. Move assignment transfers that representation and is `noexcept`. Both overloads return a reference to the destination and perform no filesystem lookup. The moved-from `Path` remains valid, but its value is unspecified by the public contract; assign a new path before relying on it.

Do not read or assign the same `Path` concurrently without synchronization.

## Example

Given two valid paths:

```cpp
destination = source;
```

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L122)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
- [`Path`](/docs/reference/files/types/path/)
