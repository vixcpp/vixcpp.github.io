# vix::files::RemoveTreeOptions::ignore_missing

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr RemoveTreeOptions ignore_missing() noexcept
{
    return RemoveTreeOptions{MissingPathPolicy::ignore};
}
```

Ignores an already-missing target path.

Options treating a missing target as success.

Other removal failures, such as permission errors, are still reported.


This function constructs a policy value and does not access the filesystem. [`remove_tree()`](/docs/reference/files/functions/remove_tree/) applies it later: a missing root is accepted, while failures during traversal or removal remain errors. This option does not make recursive removal safe, atomic, or reversible.

## Example

```cpp
auto options = vix::files::RemoveTreeOptions::ignore_missing();
```

Pass it only when absence of the root is an acceptable outcome.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L530)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
