# vix::files::DirectoryEntry::path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [DirectoryEntry](/docs/reference/files/types/directoryentry/)

Declared in `<vix/files/FileInfo.hpp>`

```cpp
[[nodiscard]] const Path &path() const noexcept
{
    return path_;
}
```

Returns the entry's filesystem path.

Read-only reference to the stored Path.

The path identifies the discovered entry, rather than only its filename component.

Use Path::filename() to obtain the final path component.

The returned reference must not outlive this DirectoryEntry object.

It also becomes unsuitable to retain across assignment or destruction of the same entry. Copy the `Path` if it must outlive the entry; coordinate concurrent access to the entry with ordinary C++ synchronization.

## Example

Given a `DirectoryEntry entry`:

```cpp
vix::files::Path saved = entry.path();
```

`saved` owns a path value after `entry` is destroyed.

## Source code

- [FileInfo.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp#L333)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
