# Error handling

Filesystem operations fail for reasons that are often outside the application's control. A file may be absent, permissions may have changed, or a device may no longer be able to accept writes. Files reports these operational failures through `vix::Result` and uses the error model defined by Vix Standard.

## Checking an operation

A `Result<T>` contains either a successful value of type `T` or a `vix::Error`. Operations that do not produce a value, such as `create_directory()` and `write_utf8()`, return `Result<void>`. In both cases, the boolean conversion tells you whether the operation succeeded.

Some successful values also have a notion of absence. `exists()` returns `Result<bool>`, for example, so a successful result containing `false` means that the target was not found. It is different from a failed result, where the operation could not determine whether the target exists. Similarly, `DirectoryIterator::next()` returns a successful empty optional at the end of a directory; an iteration error is a failed result instead.

The following program distinguishes the three outcomes of `exists()`. Save it as `main.cpp` and use the source-based build described in [Getting started](/docs/domains/files/getting-started/).

```cpp
#include <vix/files/Files.hpp>

#include <iostream>

int main(int argc, char* argv[])
{
    using namespace vix::files;

    if (argc != 2)
    {
        std::cerr << "Usage: files_example <path>\n";
        return 2;
    }

    auto path = Path::from_utf8(argv[1]);
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto present = exists(path.value());
    if (!present)
    {
        std::cerr << present.error().message() << '\n';
        return 1;
    }

    std::cout << (present.value() ? "Found" : "Not found") << '\n';
    return 0;
}
```

Both `Found` and `Not found` are normal outcomes in this program. An inaccessible path is not necessarily an absent path. Also, a successful existence check does not establish that the next operation on the path will succeed. If the application needs to open the file, it must check the result of `open()` independently.

Access the value or error only after checking the result. `value()` on an lvalue borrows a successful value, whereas `take()` transfers it. A result still reports success after `take()`, but its payload can no longer be accessed. `Result<void>` has no value to extract. See [Resource ownership](/docs/domains/files/resource-ownership/) for the relationship between results and open filesystem resources.

## Error identities

An `Error` has an identity consisting of a domain and a numeric code. Files defines its identities in `<vix/files/Errors.hpp>` under `vix::files::errors`. They belong to the `vix.files` domain. Published identities are intended to retain their domain, code and meaning across compatible releases.

Compare the full identity when deciding how to recover from an error. Do not compare only the numeric code: another domain can use the same number for an unrelated condition. Diagnostic messages are intended for people and may vary between platforms and releases.

The following program reads an optional UTF-8 configuration file. It uses built-in defaults only if Files reports `not_found`. Invalid text, insufficient permissions and other failures are returned to the caller instead of being mistaken for a missing configuration.

```cpp
#include <vix/files/Files.hpp>

#include <iostream>
#include <string>

vix::Result<std::string> load_config(const vix::files::Path& path)
{
    using namespace vix::files;

    auto content = read_utf8(path, ReadLimit{4096});
    if (content)
        return content.take();

    if (content.error().identity() == errors::not_found)
        return std::string{"mode=default\n"};

    return content.error().with_context({"path", path.display()});
}

int main()
{
    auto path = vix::files::Path::from_utf8("config.txt");
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto config = load_config(path.value());
    if (!config)
    {
        const auto& error = config.error();
        std::cerr << error.identity().domain() << ':'
                  << error.identity().code() << ": "
                  << error.message() << '\n';

        for (const auto& context : error.contexts())
            std::cerr << context.key << ": " << context.value << '\n';

        return 1;
    }

    std::cout << config.value();
    return 0;
}
```

Run this example from a directory containing no `config.txt`. It prints `mode=default` and exits successfully. When the file exists and contains valid UTF-8 within the limit, the program prints its contents. A file larger than 4096 bytes produces `errors::size_limit_exceeded` instead. The example does not create, replace or remove the configuration file. It demonstrates a recovery policy, not a parser for configuration syntax.

The call to `with_context()` returns an enriched error without changing its identity or cause. Here the application chooses the key `path` for its diagnostics; Standard does not define a universal set of context keys. The `Error` owns these strings, but the views returned by `message()` and `contexts()` must not outlive their underlying storage.

## Errors reported by Files

The following identities are declared by the current public header. Their presence in the header does not imply that every provider can distinguish every condition.

| Code | Identity in `vix::files::errors` | Meaning |
| --- | --- | --- |
| 1 | `not_found` | The requested file or directory was not found. |
| 2 | `already_exists` | An entry already exists. |
| 3 | `permission_denied` | Access was denied. |
| 4 | `invalid_path` | The path is not accepted for the operation. |
| 5 | `path_not_utf8` | A path cannot be represented as valid UTF-8. |
| 6 | `symlink_not_allowed` | The operation rejects the encountered symbolic link. |
| 7 | `not_a_file` | The target is not an expected file. |
| 8 | `not_a_directory` | The target is not a directory. |
| 9 | `invalid_offset` | The requested file position is invalid. |
| 10 | `size_limit_exceeded` | The content exceeds the requested read limit. |
| 11 | `invalid_utf8` | File contents or supplied text contain invalid UTF-8. |
| 12 | `read_failed` | A read failed. |
| 13 | `write_failed` | A write failed. |
| 14 | `close_failed` | Closing a resource failed. |
| 15 | `flush_failed` | Synchronization of file data failed. |
| 16 | `create_failed` | Creation of an entry failed. |
| 17 | `remove_failed` | Removal of an entry failed. |
| 18 | `rename_failed` | Renaming an entry failed. |
| 19 | `copy_failed` | Copying a file failed. |
| 20 | `cleanup_failed` | Cleanup after an operation failed. |
| 21 | `not_same_filesystem` | The operation requires both paths to be on the same filesystem. |
| 22 | `resource_exhausted` | A required system resource is exhausted. |
| 23 | `no_space` | Insufficient filesystem space. |
| 24 | `read_only_filesystem` | Modification is prohibited by a read-only filesystem. |
| 25 | `name_too_long` | A path or name exceeds a supported limit. |
| 26 | `quota_exhausted` | A filesystem quota is exhausted. |
| 27 | `interrupted` | A filesystem operation was interrupted. |
| 28 | `device_failure` | A device reported a failure. |
| 29 | `io_failure` | A general filesystem I/O failure. |

### Native failures

Files translates errors from its native providers into the identities above. If there is no specific translation for a native error, the provider uses an operation-specific fallback. Consequently, `close()` can return an identity other than `close_failed`, and `copy_file()` can propagate an error originating in opening, reading, writing or closing a file.

For example, the current POSIX provider maps `EACCES` and `EPERM` to `permission_denied`, `ENOSPC` to `no_space`, and `EIO` to `device_failure`. It also maps `EINTR` to `interrupted`. The current POSIX read and write implementations do not automatically retry an interrupted native transfer. An interruption is not a Vix cancellation outcome.

The Windows provider translates errors from Win32, the C runtime and `std::filesystem`. Its mappings are not identical to the POSIX mappings; in particular, the current Windows code has no dedicated translation for every POSIX-specific storage or device failure. Native diagnostics may contain the operation name and a system message or numeric Windows error code. These are diagnostic details, not a structured native-error interface.

Handle the specific identities relevant to the application, but always retain a general failure path. The mapping examples above describe the current implementation, not an exhaustive guarantee for every native error. See [Platform support](/docs/domains/files/platform-support/) for platform differences.

## Propagating an error

A function returning `Result<T>` or `Result<void>` can return an `Error` directly. If a higher-level function exposes Files failures as part of its contract, preserve the original identity, as `load_config()` does. Add diagnostic context when it helps the caller understand the operation that failed.

When an abstraction owns a different error vocabulary, it can construct an error with its own identity and retain the lower-level error as a cause. The following helper belongs to an application, not to Files:

```cpp
vix::Error configuration_error(const vix::Error& cause)
{
    constexpr auto load_failed =
        vix::ErrorIdentity::define<"example.config">(1);

    return vix::Error{
        load_failed,
        "Cannot load configuration",
        cause
    };
}
```

The returned error has identity `example.config:1`. Its `cause()` points to an immutable copy of the underlying error, preserving the original identity and diagnostic information. `cause()` returns `nullptr` if no cause is present. Do not retain the non-owning pointer beyond the lifetime of its owning error. A diagnostic routine can inspect the chain, but ordinary recovery logic should generally depend on the identities defined by the abstraction it calls.

Files itself uses this mechanism when a copy fails and the subsequent destination cleanup also fails. The resulting `cleanup_failed` error retains the initial transfer or close error as its cause. Not every error contains a cause or context, and the cleanup error does not necessarily contain all native details of the secondary failure.

## Failure does not imply rollback

A failed result says that an operation did not complete successfully. It does not, in general, say that the filesystem is unchanged.

| Operation | Possible effects when it fails |
| --- | --- |
| `read_all()` / `read_utf8()` | No partial content is returned; reading or closing may already have taken place. |
| `write_all()` / `write_utf8()` | The destination may have been created, truncated or partially written. Invalid UTF-8 supplied to `write_utf8()` is rejected before opening the destination. |
| `create_directories()` | Some missing directories may already have been created. |
| `copy_file()` | The destination may be changed; cleanup is attempted for a destination classified as newly created. |
| `remove_tree()` | Part of the tree may already have been removed. |
| `File::flush()` | Synchronization failed; the file remains open, but durability is not established. |
| `File::close()` | The wrapper releases ownership even when native closing reports an error. |

The current implementation has known integrity defects in copy and recursive removal, including possible loss of source data during a copy and incorrect destination cleanup. Do not assume that a successful copy or a reported failure is sufficient evidence of data preservation. See [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) before using these operations on important data.

Retry policies must account for side effects. Repeating a failed creation may encounter the entry created during the first attempt. Repeating a replacement can truncate data again. A write that reports insufficient space may have transferred some data before the failure; the original contents are not restored. Files does not provide a transactional recovery or automatic retry policy.

When a high-level read or write fails before its final explicit close, RAII releases the resource, but a secondary close error is not necessarily returned. Where an operation needs to observe synchronization and closing separately, use an owning `File`, check `flush()` when appropriate, and check `close()` explicitly. A failed `close()` does not make the original descriptor available for another closing attempt through the same object; subsequent `close()` calls return the recorded error.

## Contract violations and allocation failure

An operational error is different from a programming fault. Calling `error()` on a successful result, accessing an unsuccessful or consumed value, reading from a closed file, or requesting access incompatible with the file's mode violates a contract. The current implementation calls `std::terminate()` for these violations. There is no failed `Result` to inspect afterward.

Heap exhaustion is also outside the ordinary Files error model. Allocations guarded by Standard's internal allocation policy terminate on allocation failure instead of producing an `Error`. This is distinct from exhausting native descriptors, which may be reported as `resource_exhausted`. Not all C++ allocations in or around Files are covered by that internal policy, so the result-based interface should not be interpreted as a universal guarantee that no exception can propagate or that all resource failures are recoverable.

Choose an appropriate `ReadLimit` for whole-file reads and use caller-provided buffers for large or unpredictable inputs. See [Memory and performance](/docs/domains/files/memory-and-performance/) for the costs and limits of these approaches.

The two complete programs on this page and the application error helper were checked against the supplied Files and Standard source snapshot on Linux x86-64. Native behavior on other platforms requires separate validation.
