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

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L362)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
- [`WriteOptions`](/docs/reference/files/types/writeoptions/)
