# vix::files::errors::not_found

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto not_found = ErrorIdentity::define<"vix.files">(1);
```

The requested file or directory was not found.

Domain: `vix.files`. Code: `1`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A path lookup or an existing-only policy may report this identity. Treat it as optional absence only when the calling operation permits that recovery.

The current providers translate recognized missing-file or missing-path native failures to this identity. `exists()` instead returns `false` for ordinary absence. A separate operation may still fail after a successful existence check because filesystem state can change between calls.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Handle an optional input file at the operation boundary:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::not_found)
{
    // Apply the application's missing-input policy.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L68)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L43)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L41)
- [FilesWindows.cpp: filesystem and Win32 translations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Related documentation

- [Files API reference](/docs/reference/files/)
