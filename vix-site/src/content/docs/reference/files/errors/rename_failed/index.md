# vix::files::errors::rename_failed

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Errors](/docs/reference/files/errors/)

Declared in `<vix/files/Errors.hpp>`

```cpp
inline constexpr auto rename_failed = ErrorIdentity::define<"vix.files">(18);
```

Renaming a filesystem entry failed.

Domain: `vix.files`. Code: `18`. Compare the full `ErrorIdentity`; native providers may report more specific or fallback identities for the same operation.

A native rename can fail without a portable atomicity guarantee. Inspect both names before deciding whether to retry.

`rename_replace()` uses this identity as a fallback for a failed native rename. The POSIX provider reports [`not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/) for `EXDEV`; recognized Windows errors can also receive more specific identities. A failed result does not establish a portable post-failure state for both paths.

## Example

Keep both paths available for inspection when replacement fails:

```cpp
auto renamed = vix::files::rename_replace(
    source,
    destination,
    vix::files::RenameOptions::replace());

if (!renamed && renamed.error().identity() == vix::files::errors::rename_failed)
{
    // Inspect source and destination before retrying.
}
```

## Source code

- [Errors.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Errors.hpp#L209)
- [FilesPosix.cpp: POSIX rename](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L530)
- [FilesWindows.cpp: Windows rename](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L576)

## Related documentation

- [Files API reference](/docs/reference/files/)
