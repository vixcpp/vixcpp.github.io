# vix::files::CopyOptions::create_new

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
[[nodiscard]] static constexpr CopyOptions create_new() noexcept { return CopyOptions{DestinationPolicy::create_new}; }
```

Copies only when the destination is absent.

Options requiring a new destination.


This function constructs a policy. It does not access the filesystem. The policy is applied by [`copy_file()`](/docs/reference/files/functions/copy_file/).

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L408)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
