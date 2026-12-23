# vix::files::errors::create_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto create_failed = ErrorIdentity::define<"vix.files">(16);
```

Creating a filesystem entry failed.

Domain: `vix.files`. Code: `16`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A directory creation can fail after other parents were created. Inspect the hierarchy before retrying or cleaning up.

## Example

A recursive directory creation may have made partial progress:

```cpp
auto created = vix::files::create_directories(path);

if (!created && created.error().identity() == vix::files::errors::create_failed)
{
    // Check which ancestors now exist before retrying.
}
```

See [directories](/docs/domains/files/directories/) for creation and iteration behavior.

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L195)
- [FilesPosix.cpp: directory creation failures](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L338)
- [FilesWindows.cpp: directory creation failures](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L405)

## Related documentation

- [Files API reference](/docs/reference/files/)
