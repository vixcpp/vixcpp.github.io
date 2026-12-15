# Files

The Files domain provides synchronous operations for working with files and directories. It covers path manipulation, binary and UTF-8 I/O, file positioning, metadata inspection, directory creation and traversal, copying, renaming, and removal.

This chapter documents the `3.0.0-dev` source at commit [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files). The website's release inventory describes Vix 3.0.0 from an earlier source commit. Check the installed SDK revision when using these declarations with a release archive.

The public interface is available in the `vix::files` namespace through `<vix/files/Files.hpp>`. Files requires C++20 and depends on Vix Standard. It does not require the other Vix domains.

## Paths and open files

A `Path` represents a filesystem path. Constructing one from UTF-8 text validates the input without accessing the filesystem. Operations such as `parent()`, `joined()` and `lexically_normal()` manipulate the representation of a path rather than the object it names.

Opening a path with `open()` returns a `Result<File>`. A `File` owns a native file descriptor and releases it when destroyed. It cannot be copied, but ownership can be transferred by move construction. Use `close()` explicitly when the application needs to observe a close-time error.

A path does not establish the identity of a filesystem object. Two different paths may refer to the same file, and a path may refer to a different object the next time it is opened.

## Reading and writing

`read_all()` reads a file as bytes, while `read_utf8()` reads its contents and validates their UTF-8 encoding. Both require a `ReadLimit`, expressed in bytes. If the contents exceed that limit, the operation fails rather than returning truncated data. The limit applies to the accepted contents, not to the total memory allocated by the operation.

For files that should not be loaded entirely into memory, open a `File` and use `read_some()` or `write_some()` with caller-provided buffers. These operations return the number of bytes transferred; the caller is responsible for handling partial transfers. An open file also supports positioning through `seek()` and `tell()`.

Opening or writing a file requires an explicit policy. `OpenOptions` specifies access and opening disposition, while `WriteOptions` distinguishes creating a new file from replacing an existing one. Replacement truncates the destination. A subsequent write failure may leave it partially written.

## Filesystem operations

`info()` returns the type of a filesystem object and, where available, its size and last modification time. `exists()` distinguishes an absent target from a failure to determine its existence. Neither operation reserves the object for subsequent use.

Directories can be created individually or together with their missing parents. `iterate()` opens a directory for non-recursive traversal, returning entries one at a time. The order of entries is unspecified, and the directory may change during traversal.

Files also provides operations for copying file contents, renaming entries, and removing files and directories. A rename requires the source and destination to be on the same filesystem; it does not fall back to copying and removing the source.

## Errors and side effects

Operations that can fail under normal execution return a `vix::Result`. Error identities in `vix/files/Errors.hpp` allow applications to distinguish conditions such as missing files, permission failures and read limits without inspecting diagnostic messages.

A contract violation is different from an operational failure. Reading from a closed `File`, for example, terminates the process. Allocation failure under the Standard's allocation policy is also not a recoverable Files error.

File operations are not generally transactional. A failed write, copy, directory creation or recursive removal may leave changes in the filesystem. Successful high-level writes do not imply that the data has been committed to durable storage. `File::flush()` requests native synchronization, but Files does not provide a crash-recovery protocol.

## Platform support and current limitations

Files has native providers for Linux, macOS and Windows. The POSIX provider is also configured for Android (ARM64 and x86-64, API 21 or later) and WASI Preview 2 (`wasm32-wasip2`). On WASI, filesystem access depends on the capabilities granted by the host. Path syntax, permissions, filesystem limits and some operation semantics vary by platform.

Files does not provide asynchronous I/O, cancellation, deadlines, file locking, transactional updates or filesystem isolation. Lexical path manipulation must not be used as an authorization mechanism.

The current implementation has known defects in `copy_file()` and `remove_tree()`. Copying a file onto the same underlying filesystem object can destroy its contents, and the POSIX copy cleanup may incorrectly remove an existing destination after a failure. Recursive removal does not reliably enforce its symbolic-link contract. Do not rely on these operations for data-critical or security-sensitive workflows until the defects are corrected. See [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) for the scope of these restrictions.

## Further reading

Start with [Getting started](/docs/domains/files/getting-started/) to write and read a file. The [Paths](/docs/domains/files/paths/), [Resource ownership](/docs/domains/files/resource-ownership/) and [Error handling](/docs/domains/files/error-handling/) pages describe the concepts shared by the rest of the domain.

For resource-sensitive applications, see [Streaming I/O](/docs/domains/files/streaming-io/) and [Memory and performance](/docs/domains/files/memory-and-performance/). Consult [Platform support](/docs/domains/files/platform-support/) when selecting a deployment target, and the [API reference](/docs/domains/files/api-reference/) for public types and function signatures.

## Source code

- [Files.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp) is the public umbrella header.
- [FilesCommon.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp) contains shared logic; [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp) implement native operations.

## Related documentation

- [Getting started](/docs/domains/files/getting-started/) introduces a complete program.
- [Files API reference](/docs/reference/files/) documents each public identity.
