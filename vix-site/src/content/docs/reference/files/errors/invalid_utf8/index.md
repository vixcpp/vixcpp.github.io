# vix::files::errors::invalid_utf8

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto invalid_utf8 = ErrorIdentity::define<"vix.files">(11);
```

Data contains an invalid UTF-8 sequence.

Relevant to operations requiring valid UTF-8 file content.

Domain: `vix.files`. Code: `11`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`read_utf8()` reports this for invalid file content; `write_utf8()` rejects invalid supplied text before opening the destination. Use byte I/O when text interpretation is inappropriate.

This identity concerns file content. Invalid UTF-8 supplied to `Path::from_utf8()` is reported as [`path_not_utf8`](/docs/reference/files/errors/path_not_utf8/).

## Example

Inspect the result of a text read before using its contents:

```cpp
auto content = vix::files::read_utf8(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::invalid_utf8)
{
    // Treat this file as bytes or report that it is not valid UTF-8 text.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L157)
- [FilesCommon.cpp: UTF-8 file validation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L72)

## Related documentation

- [Files API reference](/docs/reference/files/)
