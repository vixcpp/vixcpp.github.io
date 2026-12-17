# vix::files::errors::resource_exhausted

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto resource_exhausted = ErrorIdentity::define<"vix.files">(22);
```

A required system resource is exhausted.

Domain: `vix.files`. Code: `22`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Native handle or descriptor exhaustion may prevent opening or traversal. Release owned resources and apply an application-defined concurrency limit.

The providers translate recognized open-handle exhaustion conditions. This identity does not establish a fixed Vix process-wide limit or imply that retrying immediately will succeed.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Handle a failed open at the resource-admission boundary:

```cpp
auto opened = vix::files::open(
    path,
    vix::files::OpenOptions::existing(vix::files::FileAccess::read));

if (!opened && opened.error().identity() == vix::files::errors::resource_exhausted)
{
    // Release unused file resources or reduce concurrent opens.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L245)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L52)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L44)
- [FilesWindows.cpp: Win32 translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Related documentation

- [Files API reference](/docs/reference/files/)
