# vix::files::errors::already_exists

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto already_exists = ErrorIdentity::define<"vix.files">(2);
```

A filesystem entry already exists.

Typically relevant when an operation requires creating a new destination.

Domain: `vix.files`. Code: `2`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Exclusive creation can report this identity. Choose another name or handle the existing entry according to application policy; a preliminary existence check cannot reserve it.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

An exclusive open can fail because another entry already owns the name:

```cpp
auto opened = vix::files::open(
    path, vix::files::OpenOptions::create_new(vix::files::FileAccess::write));

if (!opened && opened.error().identity() == vix::files::errors::already_exists)
{
    // Choose a different destination or apply an explicit replacement policy.
}
```

A preceding `exists()` call cannot reserve the name.

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L78)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L44)
- [FilesWindows.cpp: C runtime error translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L42)
- [FilesWindows.cpp: filesystem error-code translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L63)
- [FilesWindows.cpp: Win32 error translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L82)

## Related documentation

- [Files API reference](/docs/reference/files/)
