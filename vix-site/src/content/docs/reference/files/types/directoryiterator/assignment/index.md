# vix::files::DirectoryIterator::operator=

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
DirectoryIterator &operator=(const DirectoryIterator &) = delete;

DirectoryIterator &operator=(DirectoryIterator &&) = delete;
```

Both copy and move assignment are deleted. An iterator owns a directory traversal and cannot replace its state through assignment. Move construction is the supported ownership-transfer operation.

## Example

The type traits express both assignment restrictions:

```cpp
static_assert(!std::is_copy_assignable_v<vix::files::DirectoryIterator>);
static_assert(!std::is_move_assignable_v<vix::files::DirectoryIterator>);
```

Include `<type_traits>` for this fragment.

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/DirectoryIterator.hpp#L152)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
