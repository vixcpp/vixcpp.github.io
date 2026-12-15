# vix::files::RemoveTreeOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;
RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;
```

Copy and move assignment are defaulted. Assigning a `RemoveTreeOptions` copies or transfers the selected policy without accessing the filesystem.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L534)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
