# vix::files::errors::name_too_long

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto name_too_long = ErrorIdentity::define<"vix.files">(25);
```

A filesystem path or name exceeds a supported limit.

Domain: `vix.files`. Code: `25`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A path component or complete path exceeded a native limit. Choose a shorter name; limits depend on platform and filesystem.

This identity is translated from `ENAMETOOLONG` on POSIX and matching C runtime, standard filesystem, or Win32 errors on Windows. `Path::from_utf8()` does not establish that a path fits every native filesystem limit; a later operation may fail.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Inspect a metadata query before relying on the path:

```cpp
auto metadata = vix::files::info(path);

if (!metadata && metadata.error().identity() == vix::files::errors::name_too_long)
{
    // Choose a name that fits the target filesystem.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L268)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L55)
- [FilesWindows.cpp: filesystem and Win32 translations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Related documentation

- [Files API reference](/docs/reference/files/)
