# Guarantees and limitations

Files provides synchronous access to the native filesystem. Its contracts describe how resources are acquired and released, what an operation returns on success, and how operational failures are reported. They do not imply that the filesystem is exclusively controlled by the caller or that a failed operation leaves it unchanged.

This page describes the public contracts and the limitations of the audited implementation. Where the implementation does not meet a contract, the discrepancy is identified under [Known defects](#known-defects). These defects must not be interpreted as supported behavior.

## Paths and filesystem identity

`Path::from_utf8()` validates UTF-8 input and rejects embedded NUL characters. Constructing a path does not access the filesystem. Lexical operations do not resolve symbolic links, establish permissions or determine whether a named object exists.

Path equality compares the stored representations. It does not establish whether two names refer to the same native filesystem object. Relative paths also depend on the process's working directory at the time of access.

`info()` and `exists()` report observations. A successful observation does not reserve a name or guarantee that a subsequent operation will access the same object. Directory entries have the same limitation: their paths and type hints can become outdated during traversal.

See [Paths](/docs/domains/files/paths/) and [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/).

## Resource ownership

An open `File` owns its native descriptor. A `DirectoryIterator` owns the resources used for enumeration. Neither object is copyable; move construction transfers ownership. Destruction releases resources that are still owned.

Ownership of a descriptor does not imply exclusive ownership of the underlying filesystem object. Other threads and processes may still read, modify, rename or remove it, subject to the native rules. Access to the same owning object must be coordinated by the application; Files does not provide a general thread-safety guarantee for shared objects.

Use explicit `close()` when a close-time error matters. A destructor cannot return a `Result` to the application. `File::close()` relinquishes ownership even if the native close operation reports a failure, and subsequent calls return the recorded close error rather than attempting to close the descriptor again. Directory iteration reaching its end does not close the iterator.

The Windows directory iterator currently does not expose the same close-time diagnostics as the POSIX implementation. Ordinary POSIX file descriptors also have an outstanding inheritance defect. See [Resource ownership](/docs/domains/files/resource-ownership/).

## Reading and writing

`read_all()` returns the bytes read until end-of-file, provided the content fits within the supplied `ReadLimit` and the operation completes successfully. It does not return a truncated prefix when the limit is exceeded. `read_utf8()` additionally validates the returned content as UTF-8. Neither function guarantees a consistent snapshot if another actor modifies the file during the read.

The limit is inclusive and expressed in bytes. It constrains the content accepted by the operation, not the total number of bytes read from the operating system, the memory allocated or the duration of the operation. The implementation uses a 64 KiB temporary read buffer and may read beyond the limit before detecting that it has been exceeded.

`write_utf8()` validates its input before opening the destination. Invalid UTF-8 is rejected without truncating an existing file. Once validation has succeeded, later filesystem failures may still leave changes. `write_all()` and `write_utf8()` handle partial writes internally and report success only after all supplied bytes have been transferred and the explicit close has succeeded.

Incremental operations have a different contract. `read_some()` and `write_some()` return a transfer count, not an assurance that the entire buffer was processed. With a nonempty read buffer, a successful zero-byte read indicates end-of-file; an empty buffer can also produce zero without establishing end-of-file. The caller must account for the transfer count and handle errors on each iteration.

`seek()` changes the current position without itself changing file contents or size. The native provider and filesystem determine which offsets can be represented and which positions are permitted. In append mode, positioning does not change the policy that writes append to the file. Files does not guarantee atomicity for a logical record assembled from multiple writes.

See [Reading files](/docs/domains/files/reading-files/), [Writing files](/docs/domains/files/writing-files/), [Streaming I/O](/docs/domains/files/streaming-io/) and [File positioning](/docs/domains/files/file-positioning/).

## Filesystem changes on failure

An error reports that the requested operation did not complete successfully. It is not a promise that nothing happened. Files does not automatically restore previous contents or reverse changes to a directory hierarchy.

The destination policies express the caller's intent. They are not transaction or rollback policies. In particular, `replace_existing()` does not mean that the old contents will remain available until the replacement has been fully written.

| Operation | Successful completion | Possible state after failure |
| --- | --- | --- |
| `open()` with creation or truncation | Returns an owning `File` | A file may already have been created or truncated before a later failure. |
| `read_all()`, `read_utf8()` | Returns complete accepted content | No partial content is returned. |
| `write_all()`, `write_utf8()` | All supplied bytes are written and close succeeds | A destination may be empty, partially written or newly created. Invalid UTF-8 is rejected before opening. |
| `create_directory()` | Creates the requested directory | Reports a native creation failure; it does not reserve the path. |
| `create_directories()` | The requested hierarchy exists | Some missing parents may already have been created. |
| `copy_file()` | Transfers the source contents | An existing destination may contain partial data. Cleanup of a new destination is attempted, subject to the known defects below. |
| `rename_replace()` | Completes a native rename with replacement requested | Reports a native failure; no portable transactional recovery protocol is provided. |
| `remove_file()`, `remove_directory()` | Removes the requested entry or empty directory | Reports removal failure; no rollback or guarantee of continued existence is provided. |
| `remove_tree()` | Removes the requested tree, subject to the missing-root policy | Some entries may have been removed before an error is returned. |

For copying, the intended cleanup contract is that a newly created destination is removed on failure when possible. If cleanup fails, `errors::cleanup_failed` preserves the original failure as its cause. The audited POSIX implementation does not reliably distinguish newly created destinations from preexisting ones; do not rely on this cleanup contract for critical data until that defect is corrected.

A failed operation is not necessarily safe to repeat. A second creation attempt may encounter a file left by the first attempt, and repeating a destructive operation can modify an object that was not present during the first attempt. Recovery depends on the application's policy and the state of the filesystem at that time.

## Atomicity and durability

The success of an I/O operation, its visibility to other actors and the persistence of its effects after a crash are separate properties.

`write_all()` and `write_utf8()` explicitly close the file, but do not request a separate native synchronization. `File::flush()` requests native synchronization for a write-capable file. On a read-only file it succeeds without issuing that synchronization request. Neither operation establishes a universal power-loss recovery guarantee.

`rename_replace()` uses the native rename mechanism and does not implement a copy-and-remove fallback across filesystems. Some environments provide atomic namespace replacement under particular conditions. Files does not promise this property for every supported target and filesystem. It also provides no portable mechanism for synchronizing a parent directory as part of a durable replacement protocol.

There is no multi-file transaction interface. Applications that need all-or-nothing updates, crash recovery or coordinated publication of related files must establish these properties separately and validate them on their deployment filesystem.

## Failure reporting

Filesystem failures that the implementation handles as operational errors are returned through `vix::Result`. Use the identities defined in `<vix/files/Errors.hpp>` when recovery depends on the reason for a failure. Diagnostic messages are intended for humans and are not a stable classification interface.

The identities are common across providers, but the mapping from native failures is not identical on every platform. An error whose native code is recognized may receive a more specific identity than the fallback associated with the operation. For example, a synchronization failure need not have the identity `errors::flush_failed` if the provider can classify it more precisely.

Not every failure is recoverable through a `Result`. Violating an object or result precondition can terminate the process. Allocations governed by Standard's allocation-failure policy also terminate on exhaustion. The domain does not provide a comprehensive recoverable allocation-error contract.

See [Error handling](/docs/domains/files/error-handling/).

## Resource and execution limits

Files provides no asynchronous filesystem interface, deadline or cancellation mechanism. The calling thread may block in a native operation. There is no upper bound on the duration of an open, read, write, synchronization, directory traversal or recursive removal.

The caller can limit the size of an incremental I/O buffer. That does not establish a bound on the total resource consumption of the process, the number of operations or the amount of data eventually processed. Whole-file reads require memory proportional to their accepted contents. In the current implementation, `read_utf8()` temporarily holds both the binary contents and the resulting string.

A directory iterator returns entries incrementally rather than collecting an entire directory into a container. It still owns native resources and constructs path values. Recursive removal does not expose a maximum depth, entry count or work budget; the POSIX implementation uses recursion.

The domain does not provide a configurable allocator, a global descriptor budget or a hard real-time execution guarantee. See [Memory and performance](/docs/domains/files/memory-and-performance/).

## Security boundaries

Files operates with the authority available to the process or execution host. It is not a sandbox and does not enforce application-level authorization. UTF-8 validation and lexical path manipulation must not be used as evidence that a path is confined to an authorized directory.

The public contracts define how final symbolic links are intended to be handled by different operations. These are operation-specific rules, not a general guarantee that every component of a path is free of links or that concurrent namespace changes are prevented. The current implementations have outstanding limitations in this area, particularly for destructive operations.

Applications requiring isolation must establish it outside Files using appropriate native or host controls. On WASI Preview 2, access depends on the capabilities supplied by the host. See [Security considerations](/docs/domains/files/security/).

## Known defects

The following issues remain in the source snapshot used for this documentation. They are distinct from intentional limitations such as synchronous I/O or the absence of transactions. The passing functional tests do not establish that these issues have been resolved.

### Data integrity and destructive operations

| Affected operation | Known problem | Evidence |
| --- | --- | --- |
| `copy_file()` | A source and destination referring to the same underlying file can lead to data loss while the operation reports success. | Reproduced through the public API on Linux; the Windows implementation also needs correction and validation. |
| `copy_file()` | POSIX cleanup can incorrectly remove a preexisting destination after a transfer failure. | Reproduced on Linux. |
| `remove_tree()` | The POSIX implementation does not reliably enforce the symbolic-link traversal contract and can remove unintended contents. | Reproduced on Linux. |
| `remove_tree()` | A previous native error can be mistaken for a failure of directory enumeration, resulting in an incorrect failure and possibly incomplete removal. | Reproduced on Linux. |
| Destructive path-based operations | Separate inspection and mutation steps do not provide a reliable identity or containment guarantee under concurrent namespace changes. | Source inspection; not exhaustively tested. |

Do not use the affected copy and recursive-removal operations for data-critical or security-sensitive workflows until the integrity defects are corrected and the relevant contracts have been validated. A successful `Result` alone is not evidence that these outstanding defects did not affect an operation. Avoid relying on path equality or a preliminary existence check as a substitute for a native identity guarantee.

### Native behavior and resource handling

| Area | Known issue | Evidence |
| --- | --- | --- |
| POSIX file opening | Ordinary descriptors are not opened with close-on-exec protection. | Source inspection and Linux descriptor check. |
| POSIX file opening | Some special resources can block during native opening before regular-file validation completes. | Reproduced on Linux. |
| POSIX metadata | Modification-time conversion has an arithmetic edge case near the limits of signed 64-bit nanoseconds. | Source inspection; extreme values not validated. |
| Windows metadata | Filesystem-clock conversion is approximate and extreme values require further validation. | Source inspection. |
| Windows directory iteration | Explicit close does not expose an equivalent native close error to the POSIX provider. | Source inspection. |
| Windows file opening | The type checks for some resources occur after native opening; side effects require further validation. | Source inspection. |
| Allocation handling | The implementation does not apply allocation protection uniformly to every potentially allocating path. | Source inspection. |

There are also lexical edge cases in `Path`, including normalization of an empty representation to `.` and the POSIX extension result for `..`. These are current implementation details rather than portable conventions to build new application policies around. See [Paths](/docs/domains/files/paths/).

## Functionality outside the current interface

The following capabilities are not exposed by the domain. Their absence does not imply a defect in an operation that makes no such promise.

| Capability | Current scope |
| --- | --- |
| Asynchronous I/O, cancellation and deadlines | Not provided. |
| Portable file locking and filesystem watching | Not provided. |
| Memory-mapped files and configurable allocators | Not provided. |
| Transactions and automatic rollback | Not provided. |
| Filesystem containment and directory-relative capability handles | Not provided. |
| Secure temporary-file creation as a dedicated API | Not provided. |
| Canonical path resolution and native file identity queries | Not provided. |
| Creation of symbolic links and hard links | Not provided. |
| Recursive directory copying | Not provided. |
| Full metadata preservation in file copies | Not provided; copying is a content operation. |
| Ownership, ACL and extended-attribute management | Not provided. |
| Secure erasure of file contents | Not provided. |

## Platform-dependent behavior

The public C++ interface is shared by the configured Linux, macOS, Windows, Android and WASI Preview 2 targets. The native providers determine path interpretation, permissions, file sharing, error translation and other operation semantics. The mounted filesystem can impose additional restrictions independently of the operating system.

In particular, maximum file sizes, name lengths, case sensitivity, link support, timestamp resolution, sparse allocation, caching and the behavior of concurrent access are environment-dependent. An unsigned 64-bit file size or position in the public interface does not establish that every value can be represented by the native filesystem.

See [Platform support](/docs/domains/files/platform-support/) for the configured targets and provider differences.

## Validation scope

For source commit `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, the POSIX library compiled and ordinary Files operations ran on Linux x86-64. The installed native CLI reports a different development revision. Native Windows, macOS, Android and WASI execution, crash durability and exhaustive concurrent behavior remain unverified. The known defects above remain relevant despite successful ordinary operations.

The public headers are the source of the API contracts; the known-defect notes describe where the current implementation falls short. For signatures and type definitions, see the [API reference](/docs/domains/files/api-reference/).

## Source code

- [Public Files headers](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files) declare the interfaces and policies.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp) implement the native providers whose limitations are described here.

## Related documentation

- [Security considerations](/docs/domains/files/security/) explains path trust boundaries.
- [Platform support](/docs/domains/files/platform-support/) separates configured and validated targets.
