# vix::files::RemoveTreeOptions::require_existing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RemoveTreeOptions require_existing() noexcept
{
    return RemoveTreeOptions{MissingPathPolicy::error};
}
```

Requires the target path to exist.

Options that report a missing target as an error.


This function constructs a policy value without checking the path. [`remove_tree()`](/docs/reference/files/functions/remove_tree/) later reports a missing root as an error. The policy does not guarantee that a root observed earlier will still exist, nor does it prevent partial removal after traversal starts.

## Example

```cpp
auto options = vix::files::RemoveTreeOptions::require_existing();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L519)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
