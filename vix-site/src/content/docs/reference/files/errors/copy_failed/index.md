# vix::files::errors::copy_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto copy_failed = ErrorIdentity::define<"vix.files">(19);
```

Copying a file failed.

In Vix 3.0.1, a failed staging transfer preserves a pre-existing destination. Publication or cleanup can still fail; inspect the returned error and filesystem state.

Domain: `vix.files`. Code: `19`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A copy can fail while inspecting the source, transferring bytes or publishing the staged result. The providers can report a more specific identity. Vix 3.0.0 had a separate POSIX cleanup path that could remove a pre-existing destination after failure; Vix 3.0.1 corrects that path. See the [`copy_file()` version history](/docs/reference/files/functions/copy_file/#version-history).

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

Current copy limits are described in [copying and renaming](/docs/domains/files/copying-and-renaming/).

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L219)
- [FilesPosix.cpp: copy preparation and transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L474)
- [FilesWindows.cpp: copy preparation and transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L526)

## Related documentation

- [Files API reference](/docs/reference/files/)
