# vix::files::RenameOptions::RenameOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
RenameOptions() = delete;

RenameOptions(const RenameOptions &) = default;

RenameOptions(RenameOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `RenameOptions` policy value; constructing or copying an option does not access the filesystem.

Use `replace()` to obtain the currently supported policy. Copying or moving this small option value does not reserve a destination path or perform a rename.

## Example

```cpp
auto original = vix::files::RenameOptions::replace();
vix::files::RenameOptions copy{original};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L461)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
