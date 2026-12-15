# vix::files::errors::cleanup_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto cleanup_failed = ErrorIdentity::define<"vix.files">(20);
```

Cleanup of a filesystem resource failed.

Indicates a failure while performing cleanup work.

Domain: `vix.files`. Code: `20`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`copy_file()` reports this when transfer failed and its attempted destination cleanup also failed. The original transfer error is retained as the cause; inspect the destination before recovery.

## Example

A copy can report a cleanup failure while retaining the original transfer error as its cause:

```cpp
auto copied = vix::files::copy_file(
    source, destination, vix::files::CopyOptions::create_new());

if (!copied && copied.error().identity() == vix::files::errors::cleanup_failed)
{
    const auto* original = copied.error().cause();
    // Inspect original and the destination before attempting recovery.
}
```

See [copy failures and cleanup](/docs/domains/files/copying-and-renaming/#copy-failures-and-cleanup) for current limitations.

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp#L228)
- [FilesPosix.cpp: failed-copy cleanup reporting](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L525)
- [FilesWindows.cpp: failed-copy cleanup reporting](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L572)

## Related documentation

- [Files API reference](/docs/reference/files/)
