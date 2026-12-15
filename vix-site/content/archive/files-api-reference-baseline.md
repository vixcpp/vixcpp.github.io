# API reference

The Files interface is declared in `<vix/files/Files.hpp>`. All types and functions on this page belong to `vix::files`, except the error identities, which belong to `vix::files::errors`, and the types explicitly qualified with `vix::` or `std::`.

Files requires C++20 and Vix Standard. In a source build, link against `vix::files`. See [Platform support](/docs/domains/files/platform-support/) for target selection and distribution considerations.

The declarations below are public-interface synopses taken from the audited headers. Private members and inline definitions are omitted; these are reference declarations, not replacement headers. Include the actual Vix headers when compiling a program. Operations marked `[[nodiscard]]` return information that should not be discarded.

Operational failures are represented by `vix::Result<T>` or `vix::Result<void>`. Check the result before calling `value()`, `take()` or `error()` as appropriate. A violated precondition can terminate the process, and the Standard's allocation policy is not a recoverable filesystem error. See [Error handling](/docs/domains/files/error-handling/).

## Headers

| Header | Public interface |
| --- | --- |
| `<vix/files/Files.hpp>` | [Filesystem functions](#filesystem-functions); includes all other public Files headers |
| `<vix/files/Path.hpp>` | [`Path`](#path) |
| `<vix/files/File.hpp>` | [`File`](#file) |
| `<vix/files/Options.hpp>` | [Options and policies](#options-and-policies) |
| `<vix/files/FileInfo.hpp>` | [`FileInfo`, `DirectoryEntry` and their enums](#metadata-and-directory-entries) |
| `<vix/files/DirectoryIterator.hpp>` | [`DirectoryIterator`](#directoryiterator) |
| `<vix/files/Errors.hpp>` | [Error identities](#error-identities) |

The internal `detail` interfaces are not part of the installed public API.

## Filesystem functions

Header: `<vix/files/Files.hpp>`.

### File I/O

#### `open()`


```cpp
[[nodiscard]] vix::Result<File> open(
    const Path &path,
    OpenOptions options);
```

Opens a regular file according to its access and disposition. Success transfers ownership of a native resource through `File`. Read-only opening may follow links; write-capable opening is intended to reject a final symbolic link. An opening failure can occur after creation or truncation. The current implementation can block before rejecting certain special files. See [Opening files](/docs/domains/files/opening-files/).

#### `read_all()`


```cpp
[[nodiscard]] vix::Result<std::vector<std::byte>> read_all(
    const Path &path,
    ReadLimit limit);
```

Reads bytes until EOF within the inclusive limit. A limit violation returns `errors::size_limit_exceeded`, not a truncated vector. Memory use grows with the content; the limit is not a bound on total allocation. A final close error can also cause failure.

#### `read_utf8()`


```cpp
[[nodiscard]] vix::Result<std::string> read_utf8(
    const Path &path,
    ReadLimit limit);
```

Reads the complete file and validates UTF-8. Invalid encoding returns `errors::invalid_utf8`. The limit is measured in bytes, not characters; valid text is not normalized or parsed. See [Reading files](/docs/domains/files/reading-files/).

#### `write_all()`


```cpp
[[nodiscard]] vix::Result<void> write_all(
    const Path &path,
    std::span<const std::byte> data,
    WriteOptions options);
```

Transfers all supplied bytes and explicitly closes the file. Partial transfers are handled internally. Destination replacement truncates existing contents; an error can leave partial changes. No implicit durability or rollback is promised.

#### `write_utf8()`


```cpp
[[nodiscard]] vix::Result<void> write_utf8(
    const Path &path,
    std::string_view text,
    WriteOptions options);
```

Validates UTF-8 before opening the destination, then writes through `write_all()`. Invalid encoding leaves the destination untouched by this operation; later I/O failures need not. See [Writing files](/docs/domains/files/writing-files/).

### Metadata

#### `info()`


```cpp
[[nodiscard]] vix::Result<FileInfo> info(
    const Path &path);
```

Observes the object type and available size and modification time. Follows symbolic links. The metadata does not reserve the object or provide a stable snapshot.

#### `exists()`


```cpp
[[nodiscard]] vix::Result<bool> exists(
    const Path &path);
```

Returns a successful `true` or `false` observation, or an error if the check fails. Follows symbolic links; a dangling link may report `false`. See [Metadata](/docs/domains/files/metadata/).

### Directories

#### `create_directory()`


```cpp
[[nodiscard]] vix::Result<void> create_directory(
    const Path &path);
```

Creates the final directory component. Parents must already exist, and an existing target is an error.

#### `create_directories()`


```cpp
[[nodiscard]] vix::Result<void> create_directories(
    const Path &path);
```

Creates missing directory components and accepts existing directory components. An empty path is rejected. On failure some parents may already have been created.

#### `iterate()`


```cpp
[[nodiscard]] vix::Result<DirectoryIterator> iterate(
    const Path &path);
```

Opens an owning, non-recursive iterator. The contract rejects a final symbolic link; do not treat this as a containment guarantee. Entry order is unspecified. See [Directories](/docs/domains/files/directories/).

### Removal

#### `remove_file()`


```cpp
[[nodiscard]] vix::Result<void> remove_file(
    const Path &path);
```

Removes a non-directory entry. The intended contract removes a final symbolic link itself rather than its target. There is no rollback.

#### `remove_directory()`


```cpp
[[nodiscard]] vix::Result<void> remove_directory(
    const Path &path);
```

Removes an empty directory. Does not recursively remove contents.

#### `remove_tree()`


```cpp
[[nodiscard]] vix::Result<void> remove_tree(
    const Path &path,
    RemoveTreeOptions options);
```

Recursively removes a tree, subject to the missing-root policy. Failure may leave partial removal. **Known defect:** the implementation does not reliably enforce its final-symbolic-link contract. Do not use it as a security boundary or for critical recursive deletion until corrected. See [Removing files and directories](/docs/domains/files/removing/).

### Copy and rename

#### `copy_file()`


```cpp
[[nodiscard]] vix::Result<void> copy_file(
    const Path &source,
    const Path &destination,
    CopyOptions options);
```

Copies the content of a regular file, not its complete metadata. It attempts to clean up a newly created destination after failure; `cleanup_failed` can retain the original failure as its cause. **Known defects:** copying onto the same filesystem object can destroy its content, and cleanup may incorrectly delete a preexisting destination. Do not rely on this implementation for data-critical copies.

#### `rename_replace()`


```cpp
[[nodiscard]] vix::Result<void> rename_replace(
    const Path &source,
    const Path &destination,
    RenameOptions options = RenameOptions::replace());
```

Requests a native rename with replacement, subject to platform restrictions. Source and destination must be on the same filesystem. There is no implicit copy-and-delete fallback or universal atomicity or durability guarantee. See [Copying and renaming](/docs/domains/files/copying-and-renaming/).

## Path

Header: `<vix/files/Path.hpp>`.

`Path` owns a lexical representation of a path. It is a copyable and movable value type with no default constructor. Neither construction nor lexical manipulation accesses the filesystem.


```cpp
class Path
{
public:
  Path() = delete;
  Path(const Path &);
  Path(Path &&) noexcept;
  Path &operator=(const Path &);
  Path &operator=(Path &&) noexcept;
  ~Path() = default;
  [[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
  [[nodiscard]] vix::Result<std::string> to_utf8() const;
  [[nodiscard]] std::string display() const;
  [[nodiscard]] bool empty() const noexcept;
  [[nodiscard]] bool is_absolute() const noexcept;
  [[nodiscard]] bool is_relative() const noexcept;
  [[nodiscard]] Path lexically_normal() const;
  [[nodiscard]] Path joined(const Path &relative) const;
  [[nodiscard]] std::optional<Path> parent() const;
  [[nodiscard]] std::optional<Path> filename() const;
  [[nodiscard]] std::optional<Path> extension() const;
  friend bool operator==(const Path &, const Path &) noexcept;
  friend bool operator!=(const Path &, const Path &) noexcept;
};
```

| Member | Contract |
| --- | --- |
| `from_utf8(value)` | Validates UTF-8 and rejects embedded NUL. Empty input is accepted. Windows also requires native conversion. |
| `to_utf8()` | Returns lossless UTF-8 text or an error. Native filenames may not be representable. |
| `display()` | Returns diagnostic text, escaping bytes outside printable ASCII; not a round-trip representation. |
| `empty()` | Tests whether the stored representation is empty. |
| `is_absolute()`, `is_relative()` | Classify a path under provider-specific lexical rules; an empty path is relative. |
| `lexically_normal()` | Returns a new path with simplified lexical components, without resolving links. |
| `joined(relative)` | Appends a relative path; supplying an absolute path violates the contract and terminates. |
| `parent()` | Returns the lexical parent, if available. |
| `filename()` | Returns the final component as a `Path`, if available. |
| `extension()` | Returns the lexical extension as a `Path`, if available. |
| `operator==`, `operator!=` | Compare stored representations, not native object identity. |

The current lexical rules have platform-dependent edge cases, including empty-path normalization and the extension of `..`. A normalized path is not a filesystem capability. See [Paths](/docs/domains/files/paths/).

## File

Header: `<vix/files/File.hpp>`.

Obtain a `File` through `open()`. It is move-constructible, but neither copyable nor move-assignable. Its destructor releases any descriptor still owned; errors from destructor cleanup cannot be observed through a result.


```cpp
class File
{
public:
  File() = delete;
  File(const File &) = delete;
  File &operator=(const File &) = delete;
  File(File &&) noexcept;
  File &operator=(File &&) = delete;
  ~File();
  [[nodiscard]] bool is_open() const noexcept;
  [[nodiscard]] FileAccess access() const noexcept;
  [[nodiscard]] OpenDisposition disposition() const noexcept;
  [[nodiscard]] vix::Result<std::size_t> read_some(std::span<std::byte> buffer);
  [[nodiscard]] vix::Result<std::size_t> write_some(std::span<const std::byte> buffer);
  [[nodiscard]] vix::Result<std::uint64_t> seek(std::int64_t offset, SeekOrigin origin);
  [[nodiscard]] vix::Result<std::uint64_t> tell() const;
  [[nodiscard]] vix::Result<void> flush();
  [[nodiscard]] vix::Result<void> close();
};
```

| Member | Preconditions and result |
| --- | --- |
| `is_open()` | No open-state precondition. Reports whether this object owns a descriptor. |
| `access()` | Open file required. Returns the configured access mode. |
| `disposition()` | Open file required. Returns the opening disposition. |
| `read_some(buffer)` | Open with `read` or `read_write`. Returns the actual byte count; zero with a nonempty buffer indicates EOF. An empty buffer can also return zero. |
| `write_some(buffer)` | Open with `write` or `read_write`. Returns the actual byte count, which may be less than the buffer size. Empty input succeeds with zero. Append mode directs writes to the end. |
| `seek(offset, origin)` | Open file required. Returns the resulting absolute byte position. Negative offsets are permitted when the resulting native position is valid. Seeking beyond EOF does not itself extend the file. |
| `tell()` | Open file required. Returns the current absolute byte position. |
| `flush()` | Open file required. Requests native synchronization for writable files; succeeds without native synchronization for read-only files. |
| `close()` | Releases ownership even when native closure fails. Repeated calls return the saved close error, if any, or success. Does not attempt to close the descriptor twice. |

Operations requiring an open file terminate on a closed or moved-from file. Reading with incompatible access or writing with incompatible access also violates the contract. Native errors are returned through `Result` when applicable. The public position types do not override the native offset or filesystem limits.

See [Resource ownership](/docs/domains/files/resource-ownership/), [Streaming I/O](/docs/domains/files/streaming-io/) and [File positioning](/docs/domains/files/file-positioning/).

## Options and policies

Header: `<vix/files/Options.hpp>`.

These value types express policy rather than filesystem state. All six option and limit classes below can be copied, moved and assigned, but none is default-constructible. Factory functions and accessors are `constexpr` and `noexcept` as declared.

### Enumerations


```cpp
enum class FileAccess
{
  read,
  write,
  read_write
};

enum class OpenDisposition
{
  existing,
  open_or_create,
  create_new,
  truncate_existing,
  create_or_truncate,
  append_existing,
  append_or_create
};

enum class SeekOrigin
{
  begin,
  current,
  end
};

enum class DestinationPolicy
{
  create_new,
  replace_existing,
  create_or_replace
};

enum class MissingPathPolicy
{
  error,
  ignore
};
```

`FileAccess` defines permitted transfers; `OpenDisposition` controls how opening treats an existing or missing file. `SeekOrigin` selects the beginning, current position or end of a file as the offset reference. `DestinationPolicy` is used by write and copy operations, and `MissingPathPolicy` selects how recursive removal handles a missing root.

### OpenOptions


```cpp
class OpenOptions
{
public:
  OpenOptions() = delete;
  OpenOptions(const OpenOptions &) = default;
  OpenOptions(OpenOptions &&) noexcept = default;
  OpenOptions &operator=(const OpenOptions &) = default;
  OpenOptions &operator=(OpenOptions &&) noexcept = default;
  [[nodiscard]] static constexpr OpenOptions existing(FileAccess access) noexcept;
  [[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept;
  [[nodiscard]] static constexpr OpenOptions create_new(FileAccess access) noexcept;
  [[nodiscard]] static constexpr OpenOptions truncate_existing() noexcept;
  [[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept;
  [[nodiscard]] static constexpr OpenOptions append_existing() noexcept;
  [[nodiscard]] static constexpr OpenOptions append_or_create() noexcept;
  [[nodiscard]] constexpr FileAccess access() const noexcept;
  [[nodiscard]] constexpr OpenDisposition disposition() const noexcept;
};
```

| Factory | Missing file | Existing file |
| --- | --- | --- |
| `existing(access)` | Fails | Opens without truncation |
| `open_or_create(access)` | Creates | Opens without truncation |
| `create_new(access)` | Creates | Fails |
| `truncate_existing()` | Fails | Truncates |
| `create_or_truncate()` | Creates | Truncates |
| `append_existing()` | Fails | Opens for append |
| `append_or_create()` | Creates | Opens for append |

The last four factories select write access. The first three accept an explicit `FileAccess`. Creation and opening remain subject to native permissions and resource type restrictions.

### ReadLimit


```cpp
class ReadLimit
{
public:
  ReadLimit() = delete;
  constexpr explicit ReadLimit(std::uint64_t bytes) noexcept;
  ReadLimit(const ReadLimit &) = default;
  ReadLimit(ReadLimit &&) noexcept = default;
  ReadLimit &operator=(const ReadLimit &) = default;
  ReadLimit &operator=(ReadLimit &&) noexcept = default;
  [[nodiscard]] constexpr std::uint64_t bytes() const noexcept;
  [[nodiscard]] constexpr bool operator==(const ReadLimit &) const noexcept = default;
  [[nodiscard]] static constexpr ReadLimit maximum() noexcept;
};
```

The constructor takes an inclusive limit in bytes. `bytes()` returns it; equality compares the numeric limits. `maximum()` returns the largest representable `std::uint64_t` limit, not a guarantee that such a file can be read or allocated. A zero limit accepts empty content only.

### WriteOptions and CopyOptions


```cpp
class WriteOptions
{
public:
  WriteOptions() = delete;
  [[nodiscard]] static constexpr WriteOptions create_new() noexcept;
  [[nodiscard]] static constexpr WriteOptions replace_existing() noexcept;
  [[nodiscard]] static constexpr WriteOptions create_or_replace() noexcept;
  WriteOptions(const WriteOptions &) = default;
  WriteOptions(WriteOptions &&) noexcept = default;
  WriteOptions &operator=(const WriteOptions &) = default;
  WriteOptions &operator=(WriteOptions &&) noexcept = default;
  [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};

class CopyOptions
{
public:
  CopyOptions() = delete;
  [[nodiscard]] static constexpr CopyOptions create_new() noexcept;
  [[nodiscard]] static constexpr CopyOptions replace_existing() noexcept;
  [[nodiscard]] static constexpr CopyOptions create_or_replace() noexcept;
  CopyOptions(const CopyOptions &) = default;
  CopyOptions(CopyOptions &&) noexcept = default;
  CopyOptions &operator=(const CopyOptions &) = default;
  CopyOptions &operator=(CopyOptions &&) noexcept = default;
  [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};
```

| Factory | Destination policy |
| --- | --- |
| `create_new()` | Requires an absent destination. |
| `replace_existing()` | Requires an existing destination and replaces its content. |
| `create_or_replace()` | Creates if absent, otherwise replaces. |

`destination_policy()` exposes the selected policy. These options do not imply rollback, atomic replacement or preservation of existing data after a transfer failure.

### RenameOptions


```cpp
class RenameOptions
{
public:
  RenameOptions() = delete;
  [[nodiscard]] static constexpr RenameOptions replace() noexcept;
  RenameOptions(const RenameOptions &) = default;
  RenameOptions(RenameOptions &&) noexcept = default;
  RenameOptions &operator=(const RenameOptions &) = default;
  RenameOptions &operator=(RenameOptions &&) noexcept = default;
};
```

`replace()` requests replacement under the native rename rules. It is the only public rename policy and the default argument to `rename_replace()`.

### RemoveTreeOptions


```cpp
class RemoveTreeOptions
{
public:
  RemoveTreeOptions() = delete;
  [[nodiscard]] static constexpr RemoveTreeOptions require_existing() noexcept;
  [[nodiscard]] static constexpr RemoveTreeOptions ignore_missing() noexcept;
  RemoveTreeOptions(const RemoveTreeOptions &) = default;
  RemoveTreeOptions(RemoveTreeOptions &&) noexcept = default;
  RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;
  RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;
  [[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept;
};
```

`require_existing()` selects `MissingPathPolicy::error`. `ignore_missing()` selects `MissingPathPolicy::ignore` for an absent root. Neither option suppresses arbitrary permission or I/O failures.

## Metadata and directory entries

Header: `<vix/files/FileInfo.hpp>`.

### FileType and DirectoryEntryTypeHint


```cpp
enum class FileType
{
  regular,
  directory,
  other
};

enum class DirectoryEntryTypeHint
{
  regular,
  directory,
  symlink,
  other,
  unknown
};
```

`FileType` classifies an inspected object; `info()` follows symbolic links and does not return a distinct symbolic-link type. `DirectoryEntryTypeHint` describes an enumerated entry and may be `unknown`. A hint is not authoritative metadata.

### FileInfo


```cpp
class FileInfo
{
public:
  FileInfo(FileType type,
           std::optional<std::uint64_t> size,
           std::optional<vix::WallInstant> last_modified) noexcept;
  [[nodiscard]] FileType type() const noexcept;
  [[nodiscard]] const std::optional<std::uint64_t> &size() const noexcept;
  [[nodiscard]] const std::optional<vix::WallInstant> &last_modified() const noexcept;
};
```

`type()` returns the classification. `size()` returns an optional logical byte size, and `last_modified()` returns an optional `vix::WallInstant`. An absent size is not zero; an absent timestamp is not the Unix epoch. The two optional accessors return references into the object, valid only while their referenced storage remains valid. A manually constructed `FileInfo` does not query the filesystem. See [Metadata](/docs/domains/files/metadata/).

### DirectoryEntry


```cpp
class DirectoryEntry
{
public:
  DirectoryEntry(Path path,
                 DirectoryEntryTypeHint type_hint) noexcept;
  DirectoryEntry(const DirectoryEntry &) = default;
  DirectoryEntry(DirectoryEntry &&) noexcept = default;
  DirectoryEntry &operator=(const DirectoryEntry &) = default;
  DirectoryEntry &operator=(DirectoryEntry &&) noexcept = default;
  [[nodiscard]] const Path &path() const noexcept;
  [[nodiscard]] DirectoryEntryTypeHint type_hint() const noexcept;
};
```

A `DirectoryEntry` owns a path and a type hint. `path()` returns a reference to its stored path; `type_hint()` returns the hint by value. The entry does not hold the named object open, nor does it guarantee its continuing existence.

## DirectoryIterator

Header: `<vix/files/DirectoryIterator.hpp>`.

Obtain an iterator through `iterate()`. Move construction transfers its state. Copying and move assignment are not supported.


```cpp
class DirectoryIterator
{
public:
  DirectoryIterator() = delete;
  DirectoryIterator(const DirectoryIterator &) = delete;
  DirectoryIterator &operator=(const DirectoryIterator &) = delete;
  DirectoryIterator(DirectoryIterator &&) noexcept;
  DirectoryIterator &operator=(DirectoryIterator &&) = delete;
  ~DirectoryIterator();
  [[nodiscard]] bool is_open() const noexcept;
  [[nodiscard]] vix::Result<std::optional<DirectoryEntry>> next();
  [[nodiscard]] vix::Result<void> close();
};
```

| Member | Preconditions and result |
| --- | --- |
| `is_open()` | Reports whether the iterator owns an open enumeration resource. |
| `next()` | Requires an open iterator. Returns a successful entry, successful `std::nullopt` at exhaustion, or an error. |
| `close()` | Requires valid ownership state (not moved-from). Releases the enumeration resource; repeated closure of a valid closed iterator preserves any recorded error. |
| Destructor | Releases remaining resources without returning errors. |

Enumeration skips `.` and `..`, visits immediate entries only and does not promise ordering. Exhaustion does not close the iterator. Calling `next()` after closure or movement, or calling `close()` on a moved-from iterator, terminates the process. The Windows provider currently does not expose the same native close-time diagnostics as POSIX.

## Error identities

Header: `<vix/files/Errors.hpp>`.

Each constant is an `inline constexpr auto` initialized by `ErrorIdentity::define<"vix.files">(code)`. Compare the full identity, not just the numeric code or diagnostic message. The numeric values are listed here for reference.

| Code | Identity (`vix::files::errors`) | Meaning |
| ---: | --- | --- |
| 1 | `not_found` | Target not found. |
| 2 | `already_exists` | Target already exists. |
| 3 | `permission_denied` | Access denied. |
| 4 | `invalid_path` | Path rejected. |
| 5 | `path_not_utf8` | Path cannot be represented as valid UTF-8. |
| 6 | `symlink_not_allowed` | Symbolic link rejected by operation policy. |
| 7 | `not_a_file` | Expected regular file. |
| 8 | `not_a_directory` | Expected directory. |
| 9 | `invalid_offset` | Invalid or unsupported file position. |
| 10 | `size_limit_exceeded` | Read limit exceeded. |
| 11 | `invalid_utf8` | Invalid UTF-8 content. |
| 12 | `read_failed` | Read failed. |
| 13 | `write_failed` | Write failed. |
| 14 | `close_failed` | Close failed. |
| 15 | `flush_failed` | Synchronization failed. |
| 16 | `create_failed` | Creation failed. |
| 17 | `remove_failed` | Removal failed. |
| 18 | `rename_failed` | Rename failed. |
| 19 | `copy_failed` | Copy failed. |
| 20 | `cleanup_failed` | Cleanup failed; original failure may be preserved as cause. |
| 21 | `not_same_filesystem` | Rename crosses filesystems. |
| 22 | `resource_exhausted` | System resources exhausted. |
| 23 | `no_space` | Storage space exhausted. |
| 24 | `read_only_filesystem` | Filesystem is read-only. |
| 25 | `name_too_long` | Path or name too long. |
| 26 | `quota_exhausted` | Storage quota exhausted. |
| 27 | `interrupted` | Native operation interrupted. |
| 28 | `device_failure` | Native device failure. |
| 29 | `io_failure` | Input/output failure. |

These identities are not an exhaustive per-function failure list. Providers can map native errors to more specific identities rather than operation-specific fallbacks, and the mappings are not identical across platforms. Standard contract violations and allocation failures are not ordinary Files errors. See [Error handling](/docs/domains/files/error-handling/).

## Contract status

The declarations describe the available API, not a certification of every implementation. Known defects in copy, recursive removal, native resource handling and other operations are recorded in [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/#known-defects). Read [Security considerations](/docs/domains/files/security/) before using filesystem paths across trust boundaries.

For the current validation scope, see [Platform support](/docs/domains/files/platform-support/). The [Files overview](/docs/domains/files/) provides the conceptual entry point.
