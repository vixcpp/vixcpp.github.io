# vix::files::File

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [File](/docs/reference/files/types/file/)

Declared in `<vix/files/File.hpp>`

```cpp
class File;
```

Provides controlled access to an open file.

File represents an opened regular file and owns its underlying operating-system file descriptor.

It supports:

- Reading and writing bytes.

- Moving the current file position.

- Querying the current position.

- Flushing written data.

- Explicitly closing the file.

Create a File using vix::files::open() with an appropriate OpenOptions value.

**Ownership.** File has exclusive ownership of its native descriptor.

A File cannot be copied, but it can be move-constructed. Moving transfers ownership to the new File.

The destructor releases an open descriptor.

**Reading and writing.** read_some() and write_some() may process fewer bytes than requested.

Applications must inspect the returned byte count and repeat operations when necessary.

**Error handling.** Expected filesystem failures are reported through vix::Result<T>.

Accessing a closed file or performing an operation incompatible with its access mode violates the File contract and terminates the process.

**Resource lifetime.** Use close() when closing errors must be observed.

The destructor also releases an open descriptor, but does not report closing errors.

File operations use the underlying platform's filesystem behavior and error reporting.


## Public members

- [`File`](/docs/reference/files/types/file/constructor/) — Default construction is not supported.
- [`operator=`](/docs/reference/files/types/file/assignment/) — Copy assignment is not supported.
- [`~File`](/docs/reference/files/types/file/destructor/) — Destroys the File and releases its descriptor.
- [`is_open`](/docs/reference/files/types/file/is_open/) — Checks whether the file is open.
- [`access`](/docs/reference/files/types/file/access/) — Returns the file's configured access mode.
- [`disposition`](/docs/reference/files/types/file/disposition/) — Returns the file's opening disposition.
- [`read_some`](/docs/reference/files/types/file/read_some/) — Reads bytes from the current file position.
- [`write_some`](/docs/reference/files/types/file/write_some/) — Writes bytes at the current file position.
- [`seek`](/docs/reference/files/types/file/seek/) — Changes the current file position.
- [`tell`](/docs/reference/files/types/file/tell/) — Returns the current file position.
- [`flush`](/docs/reference/files/types/file/flush/) — Flushes written file data.
- [`close`](/docs/reference/files/types/file/close/) — Closes the file and releases its descriptor.

## Source code

- [File.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/File.hpp#L123)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Resource ownership](/docs/domains/files/resource-ownership/)
