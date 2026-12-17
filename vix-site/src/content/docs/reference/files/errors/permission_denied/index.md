# vix::files::errors::permission_denied

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto permission_denied = ErrorIdentity::define<"vix.files">(3);
```

The requested filesystem access was denied.

Domain: `vix.files`. Code: `3`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Native opening, traversal, metadata and mutation may report this identity. Recheck the application's authority and the target's permissions rather than treating it as absence.

The current POSIX provider translates `EACCES`, `EPERM`, and `ENOTCAPABLE` where available. Windows translates access-denied and privilege errors. The identity does not distinguish every underlying permission or capability cause; the complete error message may contain useful native context.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check the result of an existing-file open:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::permission_denied)
{
    // Report denied access without treating the file as absent.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L85)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L45)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L43)
- [FilesWindows.cpp: filesystem and Win32 translations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Related documentation

- [Files API reference](/docs/reference/files/)
