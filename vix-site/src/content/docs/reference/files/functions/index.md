# Files functions

[Files API reference](/docs/reference/files/)

These free functions are declared in `<vix/files/Files.hpp>`. They operate on [`Path`](/docs/reference/files/types/path/) values and return [`vix::Result`](/docs/standard/results-errors/) outcomes. Handle each result at the operation boundary; a prior metadata or existence check cannot reserve a filesystem object. Calls here are synchronous, and their native filesystem work may block.

- [`vix::files::open`](/docs/reference/files/functions/open/): Opens a regular file with explicit access options.
- [`vix::files::read_all`](/docs/reference/files/functions/read_all/): Reads the complete contents of a file as bytes.
- [`vix::files::read_utf8`](/docs/reference/files/functions/read_utf8/): Reads a complete file as UTF-8 text.
- [`vix::files::write_all`](/docs/reference/files/functions/write_all/): Writes all supplied bytes to a file.
- [`vix::files::write_utf8`](/docs/reference/files/functions/write_utf8/): Writes UTF-8 text to a file.
- [`vix::files::info`](/docs/reference/files/functions/info/): Retrieves filesystem metadata for a path.
- [`vix::files::exists`](/docs/reference/files/functions/exists/): Checks whether a filesystem path exists.
- [`vix::files::create_directory`](/docs/reference/files/functions/create_directory/): Creates a single directory.
- [`vix::files::create_directories`](/docs/reference/files/functions/create_directories/): Creates a directory and any missing parents.
- [`vix::files::iterate`](/docs/reference/files/functions/iterate/): Opens a directory for sequential iteration.
- [`vix::files::remove_file`](/docs/reference/files/functions/remove_file/): Removes a file or non-directory entry.
- [`vix::files::remove_directory`](/docs/reference/files/functions/remove_directory/): Removes an empty directory.
- [`vix::files::remove_tree`](/docs/reference/files/functions/remove_tree/): Recursively removes a filesystem tree.
- [`vix::files::copy_file`](/docs/reference/files/functions/copy_file/): Copies the contents of a regular file.
- [`vix::files::rename_replace`](/docs/reference/files/functions/rename_replace/): Renames or moves a filesystem entry with replacement.

## Source code

- [Files.hpp: Public declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Files.hpp)
- [FilesCommon.cpp: Complete-read and write implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesCommon.cpp)
- [FilesPosix.cpp: POSIX filesystem operations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp)
- [FilesWindows.cpp: Windows filesystem operations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp)

## Related documentation

- [Files concepts](/docs/domains/files/)
- [Files error identities](/docs/reference/files/errors/)
