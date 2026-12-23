# vix::files::errors::size_limit_exceeded

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto size_limit_exceeded = ErrorIdentity::define<"vix.files">(10);
```

File data exceeds an allowed size limit.

Can occur when reading content with an explicit ReadLimit.

Domain: `vix.files`. Code: `10`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

`read_all()` and `read_utf8()` report this identity after accepted content would exceed `ReadLimit`. Increase the application limit deliberately or process bytes progressively.

The current complete-read implementation reads in chunks and checks the limit before adding each chunk to the returned buffer. An exceeded limit returns an error, not truncated content. The temporary read chunk still consumes memory, so the configured content limit is not a bound on every allocation made by the operation.

## Example

Set an explicit content budget for a complete read:

```cpp
auto content = vix::files::read_all(path, vix::files::ReadLimit{1024 * 1024});

if (!content && content.error().identity() == vix::files::errors::size_limit_exceeded)
{
    // Keep the limit or choose incremental reading for larger files.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L147)
- [FilesCommon.cpp: bounded complete read](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesCommon.cpp#L50)

## Related documentation

- [Files API reference](/docs/reference/files/)
