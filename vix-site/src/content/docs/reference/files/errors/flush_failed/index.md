# vix::files::errors::flush_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto flush_failed = ErrorIdentity::define<"vix.files">(15);
```

Flushing file data failed.

Domain: `vix.files`. Code: `15`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`File::flush()` can report failure of a native synchronization request. Durability is not established; the file remains open for the caller to close.

The current providers use `fsync` on POSIX and `_commit` on Windows. A recognized native failure can receive a more specific Files identity, so handle any failed `Result`, not only this fallback identity. Calling `flush()` on an open read-only `File` succeeds without a synchronization request.

## Example

Check the synchronization result before treating written data as flushed:

```cpp
auto flushed = file.flush();

if (!flushed)
{
    if (flushed.error().identity() == vix::files::errors::flush_failed)
    {
        // The native synchronization request failed with this fallback identity.
    }

    // Handle other Files identities reported by the provider as well.
}
```

See [writing files](/docs/domains/files/writing-files/) for the limits of file and directory durability.

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L188)
- [FilesPosix.cpp: POSIX synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L284)
- [FilesWindows.cpp: Windows synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L317)

## Related documentation

- [Files API reference](/docs/reference/files/)
