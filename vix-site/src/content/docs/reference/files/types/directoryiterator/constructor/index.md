# vix::files::DirectoryIterator::DirectoryIterator

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
DirectoryIterator() = delete;

DirectoryIterator(const DirectoryIterator &) = delete;

DirectoryIterator(DirectoryIterator &&) noexcept;
```

Default and copy construction are deleted. Obtain an iterator using [`vix::files::iterate()`](/docs/reference/files/functions/iterate/), then take the result's owning value. Move construction transfers the directory state. The moved-from iterator reports `false` from `is_open()`, but calling `next()` or `close()` on it violates the contract.

## Example

Given a valid `DirectoryIterator iterator`:

```cpp
vix::files::DirectoryIterator moved{std::move(iterator)};
```

Include `<utility>` for `std::move`. Close `moved` explicitly when its close result matters.

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L140)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L372)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L430)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
