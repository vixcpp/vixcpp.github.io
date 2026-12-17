# vix::files::OpenOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
OpenOptions &operator=(const OpenOptions &) = default;

OpenOptions &operator=(OpenOptions &&) noexcept = default;
```

Copy and move assignment are defaulted. Each returns a reference to the assigned object and replaces its access and disposition values without accessing the filesystem. Concurrent reading and assignment of the same `OpenOptions` requires synchronization.

## Example

```cpp
auto options = vix::files::OpenOptions::existing(vix::files::FileAccess::read);
options = vix::files::OpenOptions::append_or_create();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L132)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
- [`OpenOptions`](/docs/reference/files/types/openoptions/)
