## Concurrency and consistency {#concurrency-and-consistency}

Filesystem state is shared with other threads, processes and applications. A successful operation describes what happened during that operation; it does not generally establish that the same conditions will hold for the next one. A file may be renamed, replaced or modified while a program is using Files.

Files provides synchronous operations and owning resource types. It does not provide file locking, snapshot isolation or transactions. Applications must coordinate access when the correctness of their work depends on more than one filesystem operation.

### Paths, objects and open files {#concurrency-and-consistency--paths-objects-and-open-files}

A `Path` stores a filesystem path. It does not hold an open reference to the object named by that path. Each path-based operation resolves the name again through the native filesystem.

A `File`, on the other hand, owns an open native descriptor. Once the file is open, `read_some()`, `write_some()`, `seek()` and `tell()` operate on that descriptor rather than looking up the original path again.

Two paths may name the same object, for example through hard links. Conversely, a single path may name different objects at different times. `Path::operator==` compares path representations; it is not a test of filesystem identity. `FileInfo` does not expose a native object identifier either.

On Linux, renaming a file over an existing destination can leave a previously opened descriptor associated with the old destination object. A new open of the destination path accesses the replacement. Removing a name can likewise leave an already open file accessible through its descriptor. These are native filesystem semantics, not additional lifetime guarantees provided by Files. Windows applies its own sharing and deletion rules.

#### Observing a replacement on Linux {#concurrency-and-consistency--observing-a-replacement-on-linux}

The following program illustrates the distinction between a path and an open file. Run it in an empty directory owned by the application. It creates two example files and replaces one of them by renaming the other. Both initial writes use exclusive creation, so an existing file is not overwritten by those writes.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <cstddef>
#include <string_view>

int main()
{
    using namespace vix::files;

    auto current = Path::from_utf8("current.txt");
    auto replacement = Path::from_utf8("replacement.txt");
    if (!current || !replacement)
    {
        return 1;
    }

    if (auto result = write_utf8(current.value(), "old", WriteOptions::create_new()); !result)
    {
        return 1;
    }
    if (auto result = write_utf8(replacement.value(), "new", WriteOptions::create_new()); !result)
    {
        return 1;
    }

    auto opened = open(current.value(), OpenOptions::existing(FileAccess::read));
    if (!opened)
    {
        return 1;
    }
    auto previous = opened.take();

    auto renamed = rename_replace(replacement.value(), current.value());
    if (!renamed)
    {
        return 1;
    }

    auto latest = read_utf8(current.value(), ReadLimit{64});
    if (!latest)
    {
        return 1;
    }

    std::array<std::byte, 16> buffer{};
    auto count = previous.read_some(buffer);
    if (!count)
    {
        return 1;
    }
    if (count.value() != 3)
    {
        return 1;
    }
    if (auto closed = previous.close(); !closed)
    {
        return 1;
    }

    if (!vix::print("Current path:", latest.value()))
    {
        return 1;
    }
    auto previous_text =
        std::string_view(reinterpret_cast<const char *>(buffer.data()), count.value());
    return vix::print("Previously opened file:", previous_text) ? 0 : 1;
}
```

```console
$ vix main.cpp
Current path: new
Previously opened file: old
```

The program leaves `current.txt` containing `new`. It is an observation of native rename semantics, not a portable atomic publication or crash-recovery algorithm. The Windows provider requests read, write and delete sharing when opening a file, but that request does not override restrictions imposed by other handles or by the filesystem. The example has not been validated on Windows.

### Sharing a File between threads {#concurrency-and-consistency--sharing-a-file-between-threads}

`File` is non-copyable. This prevents independent wrappers from acquiring ownership of the same descriptor through an ordinary copy, but it does not prevent several threads from referring to the same C++ object. Exclusive ownership of a descriptor also does not imply exclusive access to the file's contents.

The current implementation does not synchronize access to the mutable state of a `File`. In particular, moving, closing or destroying it while another thread is using it must be prevented by the application. Do not assume that an operation which happens to be safe at the operating-system level makes concurrent use of the C++ wrapper safe.

The simplest arrangement is to keep a `File` local to one worker and transfer ownership only after that worker has stopped using it. If threads must share a `File`, serialize access, including its lifetime operations, with application-level synchronization. The buffers supplied to reads and writes must also remain valid for the duration of the call and must not be accessed incompatibly by other threads.

The scope of synchronization matters. For example, a reader may seek to an offset and then read a fixed-size field. Locking each call separately would still allow another thread to change the position between the seek and the read. Hold the same lock across the complete sequence, including any loop needed to finish a partial transfer. The lock must be used by every participant that shares that resource.

`DirectoryIterator` similarly owns mutable enumeration state. It should be confined to one worker or externally synchronized. Returning an entry does not transfer ownership of an open file or directory to the caller.

An in-process mutex only coordinates participants that use that mutex. It cannot prevent another process, an unrelated handle or an external application from modifying the filesystem.

### Independent opens and concurrent writes {#concurrency-and-consistency--independent-opens-and-concurrent-writes}

Opening the same regular file separately normally creates independent native file positions. Seeking on one descriptor does not reposition another independently opened descriptor on Linux. The contents are still shared; separate positions do not prevent overlapping writes or inconsistent reads.

A read can observe data that another writer has modified. `read_all()` accumulates bytes until the native read reaches EOF, and `read_utf8()` validates the resulting byte sequence. Neither checks that the file remained unchanged throughout the read. A successful UTF-8 validation is not evidence that all bytes came from one version of a document.

For applications that require a consistent view, arrange for the input to remain immutable while being read, or establish an appropriate synchronization or snapshot protocol outside Files. Checking size and modification time before and after a read may detect some changes, but matching observations do not prove that the contents were unchanged.

#### Append mode {#concurrency-and-consistency--append-mode}

`OpenOptions::append_existing()` and `OpenOptions::append_or_create()` direct writes to the end of the file. The POSIX provider uses `O_APPEND`; the Windows provider sets `_O_APPEND` on its CRT descriptor.

On POSIX filesystems that implement native append semantics, positioning at the end and performing an individual native write are coordinated by the operating system. Do not extend this property to an entire application record, a sequence of calls or every network filesystem. The Windows implementation does not establish an equivalent portable concurrent-append guarantee.

A `write_some()` call may transfer fewer bytes than requested. If a record requires several calls, another writer may append data between those calls. A successful `write_some()` is also not a durability guarantee. An application that needs complete, non-interleaved records must arrange for a single writer or coordinate all participating writers using a mechanism appropriate for the deployment environment.

Files does not expose positional I/O operations that accept an offset independently of the open file's current position, nor does it provide a public locking API.

### Checking and acting {#concurrency-and-consistency--checking-and-acting}

`exists()` and `info()` are useful for observing filesystem state. They are not reservations. A later operation may fail even though the earlier observation succeeded, or it may act on a different object.

When the intended policy is to create a file only if the name is unused, express that requirement through `OpenOptions::create_new()` or `WriteOptions::create_new()`. The provider passes the exclusive creation request to the native open operation (`O_CREAT | O_EXCL` on POSIX and `CREATE_NEW` on Windows). This avoids separating the existence check from the creation decision.

The following program uses two independent threads to request exclusive creation of `claim.txt`. Each thread has its own operation result; the main thread examines their outcomes only after both threads have joined. Run in an empty application-controlled directory, with no unrelated writers or removers. The example checks native creation behavior, not a distributed locking protocol.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

#include <array>
#include <barrier>
#include <string_view>
#include <thread>

int main()
{
    using namespace vix::files;

    auto path = Path::from_utf8("claim.txt");
    if (!path)
    {
        return 1;
    }

    const auto &target = path.value();
    const std::array<std::string_view, 2> contents{"first", "second"};
    enum class Outcome
    {
        created,
        already_present,
        failed
    };
    std::array<Outcome, 2> outcomes{Outcome::failed, Outcome::failed};
    std::barrier start{2};

    auto create = [&](std::size_t index)
    {
        start.arrive_and_wait();
        auto result = write_utf8(target, contents[index], WriteOptions::create_new());
        if (result)
        {
            outcomes[index] = Outcome::created;
        }
        else if (result.error().identity() == errors::already_exists)
        {
            outcomes[index] = Outcome::already_present;
        }
    };

    std::thread first(create, 0);
    std::thread second(create, 1);
    first.join();
    second.join();

    const bool first_won =
        outcomes[0] == Outcome::created && outcomes[1] == Outcome::already_present;
    const bool second_won =
        outcomes[1] == Outcome::created && outcomes[0] == Outcome::already_present;
    if (!first_won && !second_won)
    {
        return 1;
    }

    auto stored = read_utf8(target, ReadLimit{64});
    if (!stored || stored.value() != contents[first_won ? 0 : 1])
    {
        return 1;
    }

    return vix::print("One creation succeeded; the other was rejected.") ? 0 : 1;
}
```

```console
$ vix main.cpp
One creation succeeded; the other was rejected.
```

Either thread may succeed; there is no ordering guarantee. The program leaves the winning file in the working directory. Run it with `vix main.cpp` on a host with C++20 thread support. An external build must also configure the platform's threading requirements.

Exclusive creation protects the decision to create a new name under the applicable native filesystem semantics. It does not make writing the contents transactional. If the winning writer encounters a later write or close failure, the new file may remain empty or partially written. Nor does creation prevent an independent process from opening or removing the file afterwards. This is not a general-purpose lock file recipe.

Relative paths introduce another source of shared state: the process working directory. Constructing a relative `Path` does not capture that directory. Avoid changing it while other threads perform relative filesystem operations. An absolute path removes this particular dependency, but still does not establish object identity or authorization.

### Metadata and directory traversal {#concurrency-and-consistency--metadata-and-directory-traversal}

`FileInfo` contains observations of an object's type, optional size and optional modification time. These values can become stale immediately. The POSIX provider obtains them from `stat()`, while the Windows provider uses separate status, size and modification-time queries. The latter queries need not all describe the same state when the file changes during inspection.

`DirectoryIterator::next()` yields paths and type hints, not open references to the entries. The iterator retains the base path used for the traversal. If a directory is renamed during enumeration, an entry path returned to the application may no longer resolve to the enumerated object. Even an additional call to `info()` cannot reserve that object for the following operation.

There is no guarantee of enumeration order or a stable view of a changing directory. A program building an index or backup should be prepared to encounter missing entries, changed contents and failures during later opens. If a complete, consistent view is required, coordinate the scan with the writers or use a snapshot facility supplied by the underlying environment.

### Atomicity and durability {#concurrency-and-consistency--atomicity-and-durability}

The word *atomic* needs a specific scope. An exclusive creation decision, an individual native rename, a complete file update and an application transaction are different operations. A guarantee for one does not imply a guarantee for another.

| Operation | Scope and limitations |
| --- | --- |
| Exclusive creation | Native create-if-absent decision; subsequent writes are separate. |
| `write_all()` / `write_utf8()` | Transfers the requested bytes on success; readers may observe intermediate states. |
| `copy_file()` | Stages content before publication, but does not capture an immutable source or guarantee crash-durable replacement. |
| `rename_replace()` | Requests a native same-filesystem rename; no universal cross-platform atomic replacement guarantee. |
| `remove_tree()` | Multiple destructive operations; may leave partial changes on failure. |
| `flush()` | Requests native synchronization of a writable file, not isolation from other writers or a complete commit protocol. |

The POSIX provider calls `rename()` and the Windows provider uses `MoveFileExW()` with replacement requested. Files does not fall back to a copy-based move across filesystems. Where a native filesystem offers atomic visibility of a rename, that property concerns the name change; it does not guarantee that earlier file contents or directory updates survive a power failure.

A sequence of successful Files calls is not a transaction. Applications with crash-consistency requirements need an independently specified and tested publication and recovery protocol, including any required synchronization of directory metadata. Files does not expose a public directory synchronization operation.

### Known implementation restrictions {#concurrency-and-consistency--known-implementation-restrictions}

Vix 3.0.1 corrects the documented same-object copy, failed-copy cleanup and POSIX recursive-traversal defects. These operations still lack a general guarantee against concurrent namespace changes or crash recovery.

Do not rely on these operations for critical data or security-sensitive directory trees until the relevant defects have been corrected and validated. Application-level serialization may reduce some races among cooperating participants, but it does not correct the underlying implementation defects or protect against independent actors.

See [Copying and renaming](/docs/domains/files/#copying-and-renaming), [Removing files and directories](/docs/domains/files/#removing), and [Guarantees and limitations](/docs/domains/files/#guarantees-and-limitations) for the corresponding restrictions. [Security considerations](/docs/domains/files/#security) describes the trust boundary of path-based operations.

### Source code {#concurrency-and-consistency--source-code}

- [File.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/File.hpp) declares the owning file handle and its mutable operations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) implements native operations on POSIX.
- [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implements native operations on Windows.

### Related documentation {#concurrency-and-consistency--related-documentation}

- [Resource ownership](/docs/domains/files/#resource-ownership) covers descriptor and iterator lifetimes.
- [Security considerations](/docs/domains/files/#security) covers path resolution and untrusted changes.
