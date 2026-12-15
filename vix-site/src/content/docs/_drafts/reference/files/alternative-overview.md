# Files API Reference

The Files Domain is declared primarily in `<vix/files/Files.hpp>`, with its resource and option types in nearby public headers under `vix/files/`. All operations below belong to the `vix::files` namespace and report ordinary operational failure through `vix::Result`. A caller must check the result before accessing its payload, and must not assume that a successful path parse implies filesystem permission. The [Files chapter](/docs/domains/files) covers the motivation and complete examples.

## Public operations

```cpp title="vix/files/Files.hpp — public declarations"
Result<File> open(const Path&, OpenOptions);
Result<std::vector<std::byte>> read_all(const Path&, ReadLimit);
Result<std::string> read_utf8(const Path&, ReadLimit);
Result<void> write_all(const Path&, std::span<const std::byte>, WriteOptions);
Result<void> write_utf8(const Path&, std::string_view, WriteOptions);
Result<FileInfo> info(const Path&);
Result<bool> exists(const Path&);
Result<void> create_directory(const Path&);
Result<void> create_directories(const Path&);
Result<DirectoryIterator> iterate(const Path&);
Result<void> remove_file(const Path&);
Result<void> remove_directory(const Path&);
Result<void> remove_tree(const Path&, RemoveTreeOptions);
Result<void> copy_file(const Path&, const Path&, CopyOptions);
Result<void> rename_replace(const Path&, const Path&, RenameOptions);
```

Signatures are displayed without namespace qualification for readability. `ReadLimit` is required on whole-file reads and must be chosen based on the caller's actual memory budget. `WriteOptions`, `CopyOptions` and `RemoveTreeOptions` express potentially destructive policy rather than hiding it in default behavior. The default rename policy for the second signature is `RenameOptions::replace()` in the admitted declaration.

## Values and resource types

`Path::from_utf8` and `Path::to_utf8` form the explicit text conversion boundary; use `display()` for diagnostic presentation. `File` exposes `read_some`, `write_some`, `close`, `is_open` and `access`, and remains a non-copyable owning native-resource wrapper. `DirectoryIterator::next()` returns `Result<std::optional<DirectoryEntry>>`, so an empty optional is normal end-of-iteration rather than an error. `FileInfo` contains a type and optional metadata, and a directory entry's type hint is not an authoritative filesystem guarantee.

## Option constructors

`OpenOptions` distinguishes `existing`, `open_or_create`, `create_new`, `truncate_existing`, `create_or_truncate`, `append_existing` and `append_or_create`. `WriteOptions` and `CopyOptions` distinguish `create_new`, `replace_existing` and `create_or_replace`, while `RemoveTreeOptions` distinguishes `require_existing()` and `ignore_missing()`. Use these typed constructors so callers can see whether preexisting data can be replaced or removed. A separate `FileAccess` value specifies read, write or read/write access for relevant open forms.

## Published error identities

The identities below are defined in `vix/files/Errors.hpp` under namespace `vix::files::errors`. Not every function can produce every identity, and native failures must be normalized by the implementation according to the admitted contract. Compare `Error::identity()` with the appropriate identity rather than matching message strings.

| Identity | Code |
| --- | ---: |
| `not_found` | 1 |
| `already_exists` | 2 |
| `permission_denied` | 3 |
| `invalid_path` | 4 |
| `path_not_utf8` | 5 |
| `symlink_not_allowed` | 6 |
| `not_a_file` | 7 |
| `not_a_directory` | 8 |
| `invalid_offset` | 9 |
| `size_limit_exceeded` | 10 |
| `invalid_utf8` | 11 |
| `read_failed` | 12 |
| `write_failed` | 13 |
| `close_failed` | 14 |
| `flush_failed` | 15 |
| `create_failed` | 16 |
| `remove_failed` | 17 |
| `rename_failed` | 18 |
| `copy_failed` | 19 |
| `cleanup_failed` | 20 |
| `not_same_filesystem` | 21 |
| `resource_exhausted` | 22 |
| `no_space` | 23 |
| `read_only_filesystem` | 24 |
| `name_too_long` | 25 |
| `quota_exhausted` | 26 |
| `interrupted` | 27 |
| `device_failure` | 28 |
| `io_failure` | 29 |


## Platform and lifecycle

Files can be represented differently by native and WASI providers. An operation may fail because a directory was not preopened by a WASI host even though its path is valid UTF-8. A `File` should be closed explicitly when the caller needs to observe close errors, and metadata obtained earlier must not be treated as an atomic guarantee about a later open. See [WebAssembly](/docs/portability/webassembly) and [Ownership](/docs/standard/resources-and-ownership).
