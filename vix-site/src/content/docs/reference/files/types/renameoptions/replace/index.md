# vix::files::RenameOptions::replace

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RenameOptions replace() noexcept
{
    return RenameOptions{tag{}};
}
```

Selects destination replacement semantics.

Options permitting replacement during renaming.

Renaming across different filesystems is not supported by the domain's rename operation.


This function constructs the only public `RenameOptions` policy. It does not inspect either path or perform a filesystem operation. [`rename_replace()`](/docs/reference/files/functions/rename_replace/) applies the policy later; replacement remains subject to platform and filesystem restrictions, and cross-filesystem renaming is unsupported.

## Example

```cpp
auto options = vix::files::RenameOptions::replace();
auto result = vix::files::rename_replace(source, destination, options);
```

Check `result` before assuming either path has its intended post-rename state.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L472)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
