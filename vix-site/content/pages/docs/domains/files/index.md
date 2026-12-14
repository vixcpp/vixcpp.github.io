# Files

The Files Domain owns paths, file handles, directory iteration, metadata, and bounded whole-file operations. Include `<vix/files/Files.hpp>` for the operations and `<vix/files/Options.hpp>` for the policy types. Calls return `vix::Result<T>`; handle their error identities instead of treating a partial read or write as complete success.

## Paths and metadata

`Path::from_utf8()` validates a UTF-8 path before constructing a value. `to_utf8()` can fail when a native path cannot be represented as UTF-8, while `display()` is for diagnostics. `is_absolute()`, `is_relative()`, `lexically_normal()`, `joined()`, `parent()`, `filename()`, and `extension()` inspect or transform paths without asserting that a file exists. Lexical normalization is not a filesystem authorization check: symbolic links and races must still be considered when a path is opened.

`info(path)` returns a `FileInfo` with type and optional size and modification time; it follows symbolic links to their targets. `exists(path)` returns a result because a filesystem observation itself may fail. `iterate(path)` returns a move-only `DirectoryIterator`; repeatedly call `next()` until its successful optional result is empty, then close it. Directory entry type hints may need a later `info()` check when certainty matters.

## Bounded reading and deliberate writing

`read_all(path, ReadLimit)` owns a byte vector, and `read_utf8(path, ReadLimit)` validates and returns text. Exceeding the limit is an error, not silent truncation. A whole-file read still requires memory proportional to the permitted content; it is not a process-wide RSS limit. Use `open(path, OpenOptions)` and a move-only `File` for incremental work. `read_some()` and `write_some()` report actual byte counts, so a caller must handle partial operations. `seek()`, `tell()`, `flush()`, and `close()` expose their own failures; destruction closes the descriptor but cannot report a close error.

```cpp
#include <vix/files/Files.hpp>

int main()
{
    auto path = vix::files::Path::from_utf8("note.txt");
    if (!path) return 1;
    auto written = vix::files::write_utf8(
        path.value(), "hello\n", vix::files::WriteOptions::create_or_replace());
    if (!written) return 2;
    auto text = vix::files::read_utf8(path.value(), vix::files::ReadLimit{1024});
    return text && text.value() == "hello\n" ? 0 : 3;
}
```

`WriteOptions` and `CopyOptions` select `create_new`, `replace_existing`, or `create_or_replace`. Replacing an existing file can truncate it. `write_all()` handles partial writes internally, but a later failure may leave a partially written destination: it is not a transactional publication primitive. `write_utf8()` validates text before opening the destination. Write-capable opening rejects a final symbolic link, while read-only opening may follow one.

The remaining operations are `create_directory`, `create_directories`, `remove_file`, `remove_directory`, `remove_tree` with an explicit missing-path policy, `copy_file` with `CopyOptions`, and `rename_replace`. Recursive removal and replacement are destructive and require paths chosen by the application. Files cannot make an untrusted path safe merely by converting it to a `Path` value.
