# vix::files::DirectoryIterator::~DirectoryIterator

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryIterator](/docs/reference/files/types/directoryiterator/)

Declared in `<vix/files/DirectoryIterator.hpp>`

```cpp
~DirectoryIterator();
```

Destroys the iterator and releases its resources.

Any remaining open directory traversal is closed during destruction.

Destructor-based cleanup does not report operational closing errors.

Use close() explicitly when such errors matter.

Destruction requires exclusive access to the object. Do not destroy an iterator while another thread is calling `next()`, `close()`, or `is_open()` on it. Reaching the end does not release the traversal resource before destruction or explicit close.

## Example

Given an iterator returned by `iterate()`:

```cpp
auto closed = iterator.close();

if (!closed)
{
    // Report the close error before the destructor runs.
}
```

## Source code

- [DirectoryIterator.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/DirectoryIterator.hpp#L187)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L374)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L432)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
