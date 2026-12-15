# vix::files::RemoveTreeOptions::RemoveTreeOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
RemoveTreeOptions() = delete;

RemoveTreeOptions(const RemoveTreeOptions &) = default;

RemoveTreeOptions(RemoveTreeOptions &&) noexcept = default;
```

Default construction is deleted. Copy and move construction are defaulted and preserve the `RemoveTreeOptions` policy value; constructing or copying an option does not access the filesystem.

Use a factory to select whether an absent root is an error. The value owns only the policy and does not reserve or inspect a path. After a move, assign a new policy to the source before depending on its contents.

## Example

```cpp
auto original = vix::files::RemoveTreeOptions::require_existing();
vix::files::RemoveTreeOptions copy{original};
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L512)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
