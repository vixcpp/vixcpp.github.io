# vix::files::RemoveTreeOptions::missing_path_policy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept
{
    return policy_;
}
```

Returns the configured missing-path policy.

Returns the selected [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/) by value. The call does not inspect the filesystem. Synchronize with assignment to the same option object from another thread.

## Example

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();

if (options.missing_path_policy() == vix::files::MissingPathPolicy::error)
{
    // A missing root will be reported when remove_tree() runs.
}
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L542)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
