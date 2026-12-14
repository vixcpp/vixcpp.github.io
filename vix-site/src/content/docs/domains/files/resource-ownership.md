# Resource ownership

`File` and `DirectoryIterator` own resources obtained from the operating system. A `File` owns a native file descriptor, and a `DirectoryIterator` owns the state needed to traverse a directory. Both release their resources on destruction. This is the resource acquisition is initialization (RAII) model used throughout Vix.

A `Path`, on the other hand, represents a filesystem name. Holding a path does not keep the named file open. A `DirectoryEntry` also contains a path and a type hint, not an open file.

## Obtaining a resource

Use `open()` to obtain a `File` and `iterate()` to obtain a `DirectoryIterator`. Neither type can be default-constructed. Both functions return a `Result` because acquiring the resource can fail.

A successful `Result<File>` already owns a file through its stored value. Calling `value()` on an lvalue result borrows that object; calling `take()` transfers it to the caller. There is no need to extract the value merely to ensure that the file will be closed when the result goes out of scope.

The following function performs a single read into a caller-provided buffer while leaving the file inside the result.

```cpp
vix::Result<std::size_t> read_prefix(
    const vix::files::Path& path,
    std::span<std::byte> buffer)
{
    using namespace vix::files;

    auto opened = open(path, OpenOptions::existing(FileAccess::read));
    if (!opened)
        return opened.error();

    auto count = opened.value().read_some(buffer);
    if (!count)
        return count.error();

    auto closed = opened.value().close();
    if (!closed)
        return closed.error();

    return count.take();
}
```

The function does not necessarily fill the buffer. If reading fails, destruction of `opened` closes the file without reporting a secondary close error. If reading succeeds, the function checks the close result before returning the byte count. The caller's buffer may already contain data if closing fails.

A reference obtained from `value()` must not outlive the stored object. Do not return a reference to a file owned by a local result.

## Transferring ownership

Neither resource type supports copying or assignment. Both support move construction, which transfers ownership without opening a second native resource.

| Operation | `File` | `DirectoryIterator` |
| --- | --- | --- |
| Default construction | Deleted | Deleted |
| Copy construction | Deleted | Deleted |
| Copy assignment | Deleted | Deleted |
| Move construction | `noexcept` | `noexcept` |
| Move assignment | Deleted | Deleted |

The following program opens an existing file, extracts it from its result and transfers it to another owner. Save it as `main.cpp` and use the source-based build in [Getting started](/docs/domains/files/getting-started/). Pass the path of a readable regular file as the first argument.

```cpp
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <iostream>
#include <utility>

int main(int argc, char* argv[])
{
    using namespace vix::files;

    if (argc != 2)
    {
        std::cerr << "Usage: files_example <file>\n";
        return 1;
    }

    auto path = Path::from_utf8(argv[1]);
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto opened = open(path.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        std::cerr << opened.error().message() << '\n';
        return 1;
    }

    auto file = opened.take();
    auto reader = std::move(file);

    std::cout << std::boolalpha;
    std::cout << "Open result succeeded: " << static_cast<bool>(opened) << '\n';
    std::cout << "Original owner open: " << file.is_open() << '\n';
    std::cout << "New owner open: " << reader.is_open() << '\n';

    std::array<std::byte, 16> buffer{};
    auto count = reader.read_some(buffer);
    if (!count)
    {
        std::cerr << count.error().message() << '\n';
        return 1;
    }

    std::cout << "Bytes read: " << count.value() << '\n';

    auto closed = reader.close();
    if (!closed)
    {
        std::cerr << closed.error().message() << '\n';
        return 1;
    }

    std::cout << "New owner open after close: " << reader.is_open() << '\n';
    return 0;
}
```

On Linux, from the example directory after building, create an input in a fresh working directory:

```sh
mkdir ownership-run
cd ownership-run
printf 'abc' > input.txt
../build/files_example input.txt
```

With this three-byte regular file and no concurrent modifications, the observed output is:

```text
Open result succeeded: true
Original owner open: false
New owner open: true
Bytes read: 3
New owner open after close: false
```

There are two separate states here. `opened` records the outcome of the original open operation, which remains successful after `take()`. Its successful payload has been consumed, so calling `opened.value()` or `opened.take()` again terminates the process. In contrast, `file` is a moved-from `File` whose `is_open()` returns `false`. The descriptor now belongs to `reader`. Moving a file preserves the native file position, access mode and opening disposition.

When passing files to other functions, use `File&` for a borrowed file that the caller continues to own. Passing by value with `std::move(file)` transfers ownership to the callee. A reference does not extend the lifetime of the owner. A function that borrows a file should state whether it may change its position or close it.

## Closing a file

The destructor closes a descriptor if the `File` still owns one. It does not report a close-time error to the caller and does not call `flush()` first. Scope-based cleanup is useful on early returns and during ordinary C++ stack unwinding, but it is not a substitute for checking the outcome of an important output operation.

`File::close()` returns `Result<void>`. Once a native close has been attempted, `is_open()` returns `false` even if closing reports an error. The object no longer owns the descriptor. Repeated calls on the same closed object return success if the first close succeeded, or the saved error if it failed. They do not retry the native close. A moved-from `File` also no longer owns a descriptor; do not rely on any prior saved error state after a move.

The error identity is not necessarily `errors::close_failed`. The provider may translate a native error to a more specific identity, such as `errors::device_failure` on POSIX. See [Error handling](/docs/domains/files/error-handling/).

For a writable file, `flush()` requests synchronization through the native API (`fsync()` on POSIX and `_commit()` on Windows). A read-only file returns success without making that synchronization call. If `flush()` fails, the file remains open. Closing afterwards does not undo the failure or restore the old contents. Neither successful flushing nor successful closing alone establishes a general crash-recovery or transaction guarantee.

The high-level functions `read_all()` and `write_all()` manage a local `File` internally. They check the final close on the successful transfer path; an earlier failure can instead lead to destructor-based cleanup. `read_utf8()` and `write_utf8()` build on these operations. See [Writing files](/docs/domains/files/writing-files/) for their modification semantics.

## Directory traversal lifetime

A `DirectoryIterator` follows the same move-construction and destructor model, but its closed and moved-from states have different contracts. Reaching the end of a directory is not the same as closing the iterator. A successful `next()` with an empty optional means that there are no more entries; the iterator remains logically open until explicitly closed or destroyed.

The next program counts the immediate entries in the current directory. It transfers the iterator before starting traversal and explicitly closes it when finished. Build it in place of the previous `main.cpp`.

```cpp
#include <vix/files/Files.hpp>

#include <cstddef>
#include <iostream>
#include <utility>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8(".");
    if (!path)
    {
        std::cerr << path.error().message() << '\n';
        return 1;
    }

    auto opened = iterate(path.value());
    if (!opened)
    {
        std::cerr << opened.error().message() << '\n';
        return 1;
    }

    auto original = opened.take();
    auto iterator = std::move(original);
    std::size_t count = 0;

    while (true)
    {
        auto next = iterator.next();
        if (!next)
        {
            std::cerr << next.error().message() << '\n';
            return 1;
        }

        if (!next.value())
            break;

        ++count;
    }

    std::cout << std::boolalpha;
    std::cout << "Entries: " << count << '\n';
    std::cout << "Original owner open: " << original.is_open() << '\n';
    std::cout << "Open at end: " << iterator.is_open() << '\n';

    auto closed = iterator.close();
    if (!closed)
    {
        std::cerr << closed.error().message() << '\n';
        return 1;
    }

    std::cout << "Open after close: " << iterator.is_open() << '\n';
    return 0;
}
```

Run it from a fresh empty directory. The count excludes the special entries `.` and `..`. The observed output on Linux is:

```text
Entries: 0
Original owner open: false
Open at end: true
Open after close: false
```

Repeated `close()` calls on a valid, closed iterator are permitted. On POSIX, a native closing failure is saved and returned again on subsequent calls. Calling `close()` on a moved-from iterator, however, is a contract violation and terminates the process. Calling `next()` on either a closed or moved-from iterator also terminates.

The Windows provider currently releases its `std::filesystem::directory_iterator` without a mechanism to report a native close failure. Although the public contract allows closing errors, applications must not assume that this provider can observe them. Logical iterator state also does not establish that a native directory handle is still allocated at end-of-directory.

## Valid operations after closing or moving

| Operation | Open `File` | Closed `File` | Moved-from `File` |
| --- | --- | --- | --- |
| `is_open()` | `true` | `false` | `false` |
| `close()` | Attempts closure | Returns saved outcome | No native close |
| `access()`, `disposition()` | Valid | Contract violation | Contract violation |
| `read_some()`, `write_some()` | Requires matching access | Contract violation | Contract violation |
| `seek()`, `tell()`, `flush()` | Valid | Contract violation | Contract violation |
| Destruction | Closes descriptor | No native close | No native close |

| Operation | Open iterator (including EOF) | Closed iterator | Moved-from iterator |
| --- | --- | --- | --- |
| `is_open()` | `true` | `false` | `false` |
| `next()` | Valid | Contract violation | Contract violation |
| `close()` | Releases traversal | Returns saved outcome | Contract violation |
| Destruction | Releases remaining resources | Valid | Valid |

A contract violation terminates the process; it is not an error returned through `Result`. Checking `is_open()` does not by itself validate the access mode. Passing an empty buffer does not make reading a write-only or closed file valid.

## Ownership and the filesystem

Exclusive ownership of a descriptor is not exclusive ownership of the underlying file. Other objects or processes may have the same file open. Closing a `File` does not remove the file from the filesystem. On Linux, an open descriptor can continue to refer to an object after its name has been removed or replaced. The behavior of filesystem operations involving open files also depends on native sharing rules and the filesystem.

The public Files API does not expose the owned native descriptor for arbitrary manipulation. It does not provide a file lock or synchronization for concurrent operations on the same `File` or `DirectoryIterator`. Coordinate access, ownership transfers and destruction when an object is shared between threads. Separate owners do not remove the need for application-level coordination if they access the same filesystem object.

Resource ownership is also separate from descriptor inheritance. The current POSIX implementation opens files without `O_CLOEXEC`, so descriptors may be inherited across process execution. Applications requiring strict descriptor isolation should not assume that Files establishes it. The Windows provider uses `_O_NOINHERIT` when constructing its CRT descriptor. See [Security considerations](/docs/domains/files/security/) and [Concurrency and consistency](/docs/domains/files/concurrency-and-consistency/) for these boundaries.

The two complete programs on this page were built and run against Files and Standard on Linux x86-64 with GCC 14.2. The Windows-specific behavior is based on source inspection, not a native Windows test run.
