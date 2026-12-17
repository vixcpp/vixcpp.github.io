# vix::files::errors::no_space

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto no_space = ErrorIdentity::define<"vix.files">(23);
```

The filesystem has insufficient free space.

Domain: `vix.files`. Code: `23`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A write or creation may have partial effects before storage exhaustion is reported. Free capacity and inspect the destination before retrying.

The current POSIX and Windows providers translate recognized native insufficient-space failures to this identity. The identity does not report how many bytes a failed higher-level operation may already have written.

Native translations for this revision are linked below. Other native failures can use an operation-specific fallback identity.

## Example

Check each write before advancing a file-transfer loop:

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::no_space)
{
    // Inspect the destination before deciding whether to retry the workflow.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L252)
- [FilesPosix.cpp: Posix translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L53)
- [FilesWindows.cpp: Windows translation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L45)
- [FilesWindows.cpp: filesystem and Win32 translations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L77)

## Related documentation

- [Files API reference](/docs/reference/files/)
