# vix::files::RemoveTreeOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;

RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;
```

Copy and move assignment replace the stored [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/) and return a reference to the assigned object. Neither performs filesystem work. Synchronize assignment with other accesses to the same option object.

## Example

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();
options = vix::files::RemoveTreeOptions::ignore_missing();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L534)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
