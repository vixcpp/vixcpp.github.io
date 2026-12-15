# vix::files::errors::copy_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto copy_failed = ErrorIdentity::define<"vix.files">(19);
```

Copying a file failed.

A failed copy may leave a partially written destination.

Domain: `vix.files`. Code: `19`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A copy can fail after changing the destination. The current providers can report a more specific identity; the POSIX provider also has a cleanup defect that can remove a pre-existing destination after a failed copy. Inspect both objects before recovery.

## Example

Inspect the identity returned by a failed copy; not every failure uses this fallback:

```cpp
auto copied = vix::files::copy_file(
    source, destination, vix::files::CopyOptions::create_new());

if (!copied && copied.error().identity() == vix::files::errors::copy_failed)
{
    // Inspect both paths before retrying or cleaning up.
}
```

Current copy correctness risks are described in [copying and renaming](/docs/domains/files/copying-and-renaming/).

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L219)
- [FilesPosix.cpp: copy preparation and transfer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L474)
- [FilesWindows.cpp: copy preparation and transfer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L526)

## Related documentation

- [Files API reference](/docs/reference/files/)
