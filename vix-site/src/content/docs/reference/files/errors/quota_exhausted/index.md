# vix::files::errors::quota_exhausted

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto quota_exhausted = ErrorIdentity::define<"vix.files">(26);
```

A filesystem storage quota has been exhausted.

Domain: `vix.files`. Code: `26`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A storage quota prevented completion. A partially written destination can remain; inspect it before retrying after quota changes.

The POSIX provider maps `EDQUOT` when the platform defines it. The current Windows translation does not establish a corresponding mapping. A failed write can therefore use another identity on that platform.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check a write result before advancing a transfer:

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::quota_exhausted)
{
    // Inspect the destination and available quota before retrying.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L275)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L57)

## Related documentation

- [Files API reference](/docs/reference/files/)
