# vix::files::errors::write_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto write_failed = ErrorIdentity::define<"vix.files">(13);
```

A file write operation failed.

A failed write does not necessarily imply that no bytes were written.

Domain: `vix.files`. Code: `13`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A write may fail after earlier bytes changed the destination. Inspect or discard the partial destination according to application policy.

`File::write_some()` uses this as the fallback identity for a failed native write. A recognized native error can be translated to a more specific identity. A failed call has no returned byte count; earlier successful calls may already have changed the file. Higher-level `write_all()` can likewise leave a partial destination after an unsuccessful result.

## Example

Check each low-level write before advancing the input span:

```cpp
auto written = file.write_some(bytes);

if (!written && written.error().identity() == vix::files::errors::write_failed)
{
    // Apply the application's partial-destination policy.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L174)
- [FilesPosix.cpp: POSIX write](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L260)
- [FilesWindows.cpp: Windows write](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L295)

## Related documentation

- [Files API reference](/docs/reference/files/)
