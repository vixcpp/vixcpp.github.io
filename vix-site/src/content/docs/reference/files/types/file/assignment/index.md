# vix::files::File::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
File &operator=(const File &) = delete;

File &operator=(File &&) = delete;
```

Copy and move assignment are both deleted. A `File` exclusively owns a native descriptor; an already constructed `File` cannot receive another descriptor through assignment. Move construction is the supported ownership-transfer operation.

## Example

The type traits express both restrictions:

```cpp
static_assert(!std::is_copy_assignable_v<vix::files::File>);
static_assert(!std::is_move_assignable_v<vix::files::File>);
```

Include `<type_traits>` for this fragment.

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp#L143)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
