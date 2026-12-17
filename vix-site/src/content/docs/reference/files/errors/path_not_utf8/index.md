# vix::files::errors::path_not_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto path_not_utf8 = ErrorIdentity::define<"vix.files">(5);
```

A path cannot be represented as valid UTF-8.

Relevant when converting a native filesystem path into UTF-8 text.

Domain: `vix.files`. Code: `5`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`Path::from_utf8()` reports this identity for invalid supplied UTF-8, and `Path::to_utf8()` reports it when its stored native path cannot be converted losslessly. Windows directory enumeration can also report it when a native entry name cannot be represented as valid Unicode. Keep a native `Path` when possible; diagnostic `display()` text is not a round-trip form. File-content validation uses the separate [`invalid_utf8`](/docs/reference/files/errors/invalid_utf8/) identity.

## Example

Check conversion before using a path value:

```cpp
auto converted = vix::files::Path::from_utf8(name);

if (!converted && converted.error().identity() == vix::files::errors::path_not_utf8)
{
    // Reject or replace this invalid path text at the input boundary.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L104)
- [FilesPosix.cpp: path conversion](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L160)
- [FilesWindows.cpp: path and directory entry conversion](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L212)

## Related documentation

- [Files API reference](/docs/reference/files/)
