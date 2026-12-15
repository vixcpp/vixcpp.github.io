# vix::files::File::~File

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
~File();
```

Destroys the File and releases its descriptor.

If the File is still open, its native descriptor is closed during destruction.

Destructor-based cleanup does not report closing errors.

Use close() explicitly when the result of closing must be observed.

Destruction requires exclusive access to the object. Do not destroy a `File` while another thread is reading, writing, seeking, flushing, closing, or observing its state. Destruction releases the local descriptor; it does not synchronize with other filesystem users or make data durable.

## Example

Explicitly close before scope exit when a close error matters:

```cpp
auto closed = file.close();

if (!closed)
{
    // Report the close failure before destruction hides it.
}
```

## Source code

- [File.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L179)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp#L249)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp#L282)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
- [`File`](/docs/reference/files/types/file/)
