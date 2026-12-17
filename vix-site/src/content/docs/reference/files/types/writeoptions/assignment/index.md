# vix::files::WriteOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
WriteOptions &operator=(const WriteOptions &) = default;

WriteOptions &operator=(WriteOptions &&) noexcept = default;
```

Copy and move assignment replace the stored [`DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/) and return a reference to the assigned object. Neither performs filesystem work. Synchronize assignment with other accesses to the same option object.

## Example

```cpp
auto options = vix::files::WriteOptions::create_new();
options = vix::files::WriteOptions::replace_existing();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L362)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
