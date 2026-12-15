# Files error identities

[Files API reference](/docs/reference/files/)

These 29 identities are declared in `<vix/files/Errors.hpp>` in the `vix::files::errors` namespace. Compare the complete `vix::ErrorIdentity`, including its domain, when handling a failed `vix::Result`. An operation-specific fallback may be replaced by a more specific identity after native error translation. An identity does not by itself prove that a multi-step filesystem operation left no partial effects.

- [`vix::files::errors::not_found`](/docs/reference/files/errors/not_found/): The requested file or directory was not found.
- [`vix::files::errors::already_exists`](/docs/reference/files/errors/already_exists/): A filesystem entry already exists.
- [`vix::files::errors::permission_denied`](/docs/reference/files/errors/permission_denied/): Access was denied by filesystem permissions.
- [`vix::files::errors::invalid_path`](/docs/reference/files/errors/invalid_path/): A supplied filesystem path is invalid.
- [`vix::files::errors::path_not_utf8`](/docs/reference/files/errors/path_not_utf8/): A path cannot be represented as valid UTF-8.
- [`vix::files::errors::symlink_not_allowed`](/docs/reference/files/errors/symlink_not_allowed/): A symbolic link is not allowed by the operation.
- [`vix::files::errors::not_a_file`](/docs/reference/files/errors/not_a_file/): The target is not an expected file.
- [`vix::files::errors::not_a_directory`](/docs/reference/files/errors/not_a_directory/): The target is not a directory.
- [`vix::files::errors::invalid_offset`](/docs/reference/files/errors/invalid_offset/): A requested file offset is invalid.
- [`vix::files::errors::size_limit_exceeded`](/docs/reference/files/errors/size_limit_exceeded/): File data exceeds an allowed size limit.
- [`vix::files::errors::invalid_utf8`](/docs/reference/files/errors/invalid_utf8/): Data contains an invalid UTF-8 sequence.
- [`vix::files::errors::read_failed`](/docs/reference/files/errors/read_failed/): A file read operation failed.
- [`vix::files::errors::write_failed`](/docs/reference/files/errors/write_failed/): A file write operation failed.
- [`vix::files::errors::close_failed`](/docs/reference/files/errors/close_failed/): Closing a filesystem resource failed.
- [`vix::files::errors::flush_failed`](/docs/reference/files/errors/flush_failed/): Flushing file data failed.
- [`vix::files::errors::create_failed`](/docs/reference/files/errors/create_failed/): Creating a filesystem entry failed.
- [`vix::files::errors::remove_failed`](/docs/reference/files/errors/remove_failed/): Removing a filesystem entry failed.
- [`vix::files::errors::rename_failed`](/docs/reference/files/errors/rename_failed/): Renaming a filesystem entry failed.
- [`vix::files::errors::copy_failed`](/docs/reference/files/errors/copy_failed/): Copying a file failed.
- [`vix::files::errors::cleanup_failed`](/docs/reference/files/errors/cleanup_failed/): Cleanup of a filesystem resource failed.
- [`vix::files::errors::not_same_filesystem`](/docs/reference/files/errors/not_same_filesystem/): Paths are located on different filesystems.
- [`vix::files::errors::resource_exhausted`](/docs/reference/files/errors/resource_exhausted/): A required system resource is exhausted.
- [`vix::files::errors::no_space`](/docs/reference/files/errors/no_space/): The filesystem has insufficient free space.
- [`vix::files::errors::read_only_filesystem`](/docs/reference/files/errors/read_only_filesystem/): The filesystem does not permit modification.
- [`vix::files::errors::name_too_long`](/docs/reference/files/errors/name_too_long/): A filesystem path or name exceeds a supported limit.
- [`vix::files::errors::quota_exhausted`](/docs/reference/files/errors/quota_exhausted/): A filesystem storage quota has been exhausted.
- [`vix::files::errors::interrupted`](/docs/reference/files/errors/interrupted/): A filesystem operation was interrupted.
- [`vix::files::errors::device_failure`](/docs/reference/files/errors/device_failure/): A filesystem device reported a failure.
- [`vix::files::errors::io_failure`](/docs/reference/files/errors/io_failure/): A filesystem input/output operation failed.

## Source code

- [Errors.hpp: the 29 public Files error identities](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Errors.hpp)
- [FilesPosix.cpp: POSIX native error translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesPosix.cpp)
- [FilesWindows.cpp: Windows native error translation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/src/FilesWindows.cpp)

## Related documentation

- [Files error handling](/docs/domains/files/error-handling/)
- [Standard results and errors](/docs/standard/results-errors/)
