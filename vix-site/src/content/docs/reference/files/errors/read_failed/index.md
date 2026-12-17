# vix::files::errors::read_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto read_failed = ErrorIdentity::define<"vix.files">(12);
```

A file read operation failed.

Domain: `vix.files`. Code: `12`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A read may fail after earlier successful transfers. Retain application progress and decide whether retrying is appropriate.

`File::read_some()` uses this identity as its fallback when the native read fails. A recognized native error may be translated to a more specific identity, such as [`interrupted`](/docs/reference/files/errors/interrupted/) on POSIX. A failed call does not return a byte count; successful earlier calls remain observable through their own results.

## Example

Check one read before processing its buffer:

```cpp
auto received = file.read_some(buffer);

if (!received && received.error().identity() == vix::files::errors::read_failed)
{
    // Report or handle this native read failure.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L164)
- [FilesPosix.cpp: POSIX read](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L252)
- [FilesWindows.cpp: Windows read](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L287)

## Related documentation

- [Files API reference](/docs/reference/files/)
