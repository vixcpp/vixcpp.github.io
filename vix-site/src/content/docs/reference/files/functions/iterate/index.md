# vix::files::iterate

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Functions](/docs/reference/files/functions/)

Declared in `<vix/files/Files.hpp>`

```cpp
[[nodiscard]] vix::Result<DirectoryIterator> iterate(
    const Path &path);
```

Opens an owning, non-recursive iterator. The contract rejects a final symbolic link; do not treat this as a containment guarantee. Entry order is unspecified. See [Directories](/docs/domains/files/directories/).

## Parameters

- `path`: Directory path to traverse.

## Return

An owning [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/) on success, or an `Error` if opening fails. The iterator owns the directory resource; the `Path` is borrowed only for this call. Close the returned iterator explicitly if a close error must be observed. Its destructor releases the resource without reporting a close result.

The call is synchronous and may block while opening the directory. Each `next()` is a separate operation that can fail. The result does not snapshot directory contents: other actors can alter the directory during iteration. The final link check is not a general path-containment guarantee.

## Example

Open an iterator and handle its independent close result:

```cpp
auto opened = vix::files::iterate(path);

if (opened)
{
    auto iterator = opened.take();
    // Call iterator.next() until it reports the end or an error.
    auto closed = iterator.close();
    if (!closed)
    {
        // Report the close error.
    }
}
```

## Source code

- [Files.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Files.hpp#L510)
- [FilesPosix.cpp: Posix implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L406)
- [FilesWindows.cpp: Windows implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L465)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Directories](/docs/domains/files/directories/)
- [`Path`](/docs/reference/files/types/path/)
- [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/)
- [`vix::Result`](/docs/standard/results-errors/)
