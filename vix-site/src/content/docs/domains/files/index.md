# Files

In Vix 3.0.2, the Files domain provides synchronous operations for working with files and directories. It covers path manipulation, binary and UTF-8 I/O, file positioning, metadata inspection, directory creation and traversal, copying, renaming, and removal.

The public interface is available in the `vix::files` namespace through `<vix/files/Files.hpp>`. Files requires C++20 and uses [Vix Standard](/docs/standard/) for results and errors. Its SDK component depends directly on Standard, without requiring another Domain. Select `Files` for a native target through the [project manifest](/docs/toolchain/manifests/vix-toml/#field-targets-sdk); the [build system guide](/docs/toolchain/build-system/) explains dependency visibility.

## Paths and open files

A [`Path`](/docs/reference/files/types/path/) owns a filesystem path representation. Constructing one from UTF-8 text validates the input without accessing the filesystem. Its lexical operations manipulate the representation, not the object named by it. [Paths](/docs/domains/files/#paths) explains platform spelling and security boundaries.

[`open()`](/docs/reference/files/functions/open/) returns a `Result<File>`. A [`File`](/docs/reference/files/types/file/) owns a native descriptor, releases it at destruction and can be moved but not copied. Call [`close()`](/docs/reference/files/types/file/close/) explicitly to observe a close-time error. [Resource ownership](/docs/domains/files/#resource-ownership) covers handles and iterators.

A path does not establish the identity of a filesystem object. Two different paths may refer to the same file, and a path may refer to a different object the next time it is opened.

## Reading and writing

Use [Reading files](/docs/domains/files/#reading-files) for whole-file byte and UTF-8 reads and [Streaming I/O](/docs/domains/files/#streaming-io) for incremental transfers. A [`ReadLimit`](/docs/reference/files/types/readlimit/) limits accepted content, not total process memory.

For files that should not be loaded entirely into memory, use caller-owned buffers and handle partial transfers. [File positioning](/docs/domains/files/#file-positioning) covers offsets and append behavior.

[Opening files](/docs/domains/files/#opening-files) compares access and disposition policies. [Writing files](/docs/domains/files/#writing-files) distinguishes exclusive creation from replacement and explains partial effects.

## Filesystem operations

[Metadata](/docs/domains/files/#metadata) covers existence, type, size and modification time. An existence check never reserves the object for a later operation.

[Directories](/docs/domains/files/#directories) covers creation and non-recursive iteration. Entry order is unspecified, and the directory may change during traversal.

[Copying and renaming](/docs/domains/files/#copying-and-renaming) and [removal](/docs/domains/files/#removing) explain destination policies, filesystem boundaries and partial failure effects.

## Errors and side effects

Operations that can fail normally return [`vix::Result`](/docs/reference/standard/types/result/). Files [error identities](/docs/reference/files/errors/) distinguish missing paths, permission failures and limits without comparing message text. [Error handling](/docs/domains/files/#error-handling) covers recovery and propagation.

A contract violation is different from an operational failure. Reading from a closed `File`, for example, terminates the process. Allocation failure under the Standard's allocation policy is also not a recoverable Files error.

File operations are not generally transactional. A failed write, copy, directory creation or recursive removal may leave changes in the filesystem. Successful high-level writes do not imply that the data has been committed to durable storage. `File::flush()` requests native synchronization, but Files does not provide a crash-recovery protocol.

## Platform support and current limitations

Files has native providers for Linux, macOS and Windows. The POSIX provider is also configured for Android (ARM64 and x86-64, API 21 or later) and WASI Preview 2 (`wasm32-wasip2`). On WASI, filesystem access depends on the capabilities granted by the host. Path syntax, permissions, filesystem limits and some operation semantics vary by platform.

Files does not provide asynchronous I/O, cancellation, deadlines, file locking, transactional updates or filesystem isolation. Lexical path manipulation must not be used as an authorization mechanism.

Copying and removal still require application-level handling of concurrent path changes, partial deletion and durability. [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) gives the current boundary; the [release history](/releases/) retains version-specific corrections.

## Further reading

Start with [Getting started](/docs/domains/files/#getting-started) to write and read a file. The [Paths](/docs/domains/files/#paths), [Resource ownership](/docs/domains/files/#resource-ownership) and [Error handling](/docs/domains/files/#error-handling) pages describe the concepts shared by the rest of the domain.

For resource-sensitive applications, see [Streaming I/O](/docs/domains/files/#streaming-io) and [Memory and performance](/docs/domains/files/#memory-and-performance). Consult [Platform support](/docs/domains/files/#platform-support) when selecting a deployment target, and the [API reference](/docs/domains/files/api-reference/) for public types and function signatures.

## Related documentation

- [Getting started](/docs/domains/files/#getting-started) introduces a complete program.
- [Files API reference](/docs/reference/files/) documents each public identity.
