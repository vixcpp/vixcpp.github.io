# Files API reference

Declarations are pinned to [Vix source commit `bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c`](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files). The installed SDK or CLI may have a different revision. Public headers are `Files.hpp`, `Path.hpp`, `File.hpp`, `Options.hpp`, `Errors.hpp`, `FileInfo.hpp` and `DirectoryIterator.hpp` under `vix/files/`. Headers under `detail/` are integration interfaces, not supported application APIs.

## Functions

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

## Types

- [`vix::files::Path`](/docs/reference/files/types/path/)
- [`vix::files::File`](/docs/reference/files/types/file/)
- [`vix::files::OpenOptions`](/docs/reference/files/types/openoptions/)
- [`vix::files::ReadLimit`](/docs/reference/files/types/readlimit/)
- [`vix::files::WriteOptions`](/docs/reference/files/types/writeoptions/)
- [`vix::files::CopyOptions`](/docs/reference/files/types/copyoptions/)
- [`vix::files::RenameOptions`](/docs/reference/files/types/renameoptions/)
- [`vix::files::RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/)
- [`vix::files::FileInfo`](/docs/reference/files/types/fileinfo/)
- [`vix::files::DirectoryEntry`](/docs/reference/files/types/directoryentry/)
- [`vix::files::DirectoryIterator`](/docs/reference/files/types/directoryiterator/)

## Enumerations

- [`vix::files::FileAccess`](/docs/reference/files/enums/fileaccess/)
- [`vix::files::OpenDisposition`](/docs/reference/files/enums/opendisposition/)
- [`vix::files::SeekOrigin`](/docs/reference/files/enums/seekorigin/)
- [`vix::files::DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/)
- [`vix::files::MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/)
- [`vix::files::FileType`](/docs/reference/files/enums/filetype/)
- [`vix::files::DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/)

## Error identities

- [`vix::files::errors::not_found`](/docs/reference/files/errors/not_found/): `1`
- [`vix::files::errors::already_exists`](/docs/reference/files/errors/already_exists/): `2`
- [`vix::files::errors::permission_denied`](/docs/reference/files/errors/permission_denied/): `3`
- [`vix::files::errors::invalid_path`](/docs/reference/files/errors/invalid_path/): `4`
- [`vix::files::errors::path_not_utf8`](/docs/reference/files/errors/path_not_utf8/): `5`
- [`vix::files::errors::symlink_not_allowed`](/docs/reference/files/errors/symlink_not_allowed/): `6`
- [`vix::files::errors::not_a_file`](/docs/reference/files/errors/not_a_file/): `7`
- [`vix::files::errors::not_a_directory`](/docs/reference/files/errors/not_a_directory/): `8`
- [`vix::files::errors::invalid_offset`](/docs/reference/files/errors/invalid_offset/): `9`
- [`vix::files::errors::size_limit_exceeded`](/docs/reference/files/errors/size_limit_exceeded/): `10`
- [`vix::files::errors::invalid_utf8`](/docs/reference/files/errors/invalid_utf8/): `11`
- [`vix::files::errors::read_failed`](/docs/reference/files/errors/read_failed/): `12`
- [`vix::files::errors::write_failed`](/docs/reference/files/errors/write_failed/): `13`
- [`vix::files::errors::close_failed`](/docs/reference/files/errors/close_failed/): `14`
- [`vix::files::errors::flush_failed`](/docs/reference/files/errors/flush_failed/): `15`
- [`vix::files::errors::create_failed`](/docs/reference/files/errors/create_failed/): `16`
- [`vix::files::errors::remove_failed`](/docs/reference/files/errors/remove_failed/): `17`
- [`vix::files::errors::rename_failed`](/docs/reference/files/errors/rename_failed/): `18`
- [`vix::files::errors::copy_failed`](/docs/reference/files/errors/copy_failed/): `19`
- [`vix::files::errors::cleanup_failed`](/docs/reference/files/errors/cleanup_failed/): `20`
- [`vix::files::errors::not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/): `21`
- [`vix::files::errors::resource_exhausted`](/docs/reference/files/errors/resource_exhausted/): `22`
- [`vix::files::errors::no_space`](/docs/reference/files/errors/no_space/): `23`
- [`vix::files::errors::read_only_filesystem`](/docs/reference/files/errors/read_only_filesystem/): `24`
- [`vix::files::errors::name_too_long`](/docs/reference/files/errors/name_too_long/): `25`
- [`vix::files::errors::quota_exhausted`](/docs/reference/files/errors/quota_exhausted/): `26`
- [`vix::files::errors::interrupted`](/docs/reference/files/errors/interrupted/): `27`
- [`vix::files::errors::device_failure`](/docs/reference/files/errors/device_failure/): `28`
- [`vix::files::errors::io_failure`](/docs/reference/files/errors/io_failure/): `29`

## Source code

- [Files public headers: Declarations and contracts](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files)
- [Files implementations: Common, POSIX and Windows behavior](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/src)

## Related documentation

- [Files Domain](/docs/domains/files/)
- [Standard results and errors](/docs/standard/results-errors/)
