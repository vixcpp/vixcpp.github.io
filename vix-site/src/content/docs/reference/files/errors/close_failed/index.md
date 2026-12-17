# vix::files::errors::close_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto close_failed = ErrorIdentity::define<"vix.files">(14);
```

Closing a filesystem resource failed.

Domain: `vix.files`. Code: `14`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

Explicit closure can report a native error after the wrapper has released ownership. The same `File` cannot retry closing the descriptor.

## Example

Explicit close makes a native close error observable:

```cpp
auto closed = file.close();

if (!closed && closed.error().identity() == vix::files::errors::close_failed)
{
    // Record the failure; this File no longer owns the descriptor.
}
```

Destruction cannot report close errors. See [resource ownership](/docs/domains/files/resource-ownership/).

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Errors.hpp#L181)
- [FilesPosix.cpp: explicit file close failure](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesPosix.cpp#L144)
- [FilesWindows.cpp: explicit file close failure](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src/FilesWindows.cpp#L172)

## Related documentation

- [Files API reference](/docs/reference/files/)
