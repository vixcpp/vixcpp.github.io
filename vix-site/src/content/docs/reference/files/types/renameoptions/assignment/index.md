# vix::files::RenameOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
RenameOptions &operator=(const RenameOptions &) = default;

RenameOptions &operator=(RenameOptions &&) noexcept = default;
```

Copy and move assignment are defaulted. Both return a reference to the destination. `RenameOptions` currently has one public policy, `replace()`; assignment performs no filesystem work. Coordinate assignment with other access to the same object.

## Example

```cpp
auto options = vix::files::RenameOptions::replace();
options = vix::files::RenameOptions::replace();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L476)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`RenameOptions`](/docs/reference/files/types/renameoptions/)
