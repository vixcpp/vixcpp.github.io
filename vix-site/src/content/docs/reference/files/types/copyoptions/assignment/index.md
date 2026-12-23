# vix::files::CopyOptions::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
CopyOptions &operator=(const CopyOptions &) = default;

CopyOptions &operator=(CopyOptions &&) noexcept = default;
```

Copy and move assignment are defaulted. Assigning a `CopyOptions` copies or transfers the selected policy without accessing the filesystem.

Both overloads return a reference to the assigned object. The source and destination must remain valid during assignment; concurrent access to the same option object requires application synchronization. After move assignment, do not depend on the source object's selected policy without assigning a new one.

## Example

Change a local policy value before a later copy operation:

```cpp
auto options = vix::files::CopyOptions::create_new();
options = vix::files::CopyOptions::replace_existing();
```

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L428)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
- [`CopyOptions`](/docs/reference/files/types/copyoptions/)
