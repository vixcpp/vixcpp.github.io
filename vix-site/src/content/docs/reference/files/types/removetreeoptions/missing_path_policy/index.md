# vix::files::RemoveTreeOptions::missing_path_policy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept { return policy_; }
```

Returns the configured missing-path policy.

The selected MissingPathPolicy.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L542)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
- [`MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
