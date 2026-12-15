# vix::files::RenameOptions::replace

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RenameOptions replace() noexcept { return RenameOptions{tag{}}; }
```

Selects destination replacement semantics.

Options permitting replacement during renaming.

Renaming across different filesystems is not supported by the domain's rename operation.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`rename_replace()`](/docs/reference/files/functions/rename_replace/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L472)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
