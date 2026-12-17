# Files types

[Files API reference](/docs/reference/files/)

These eleven public types represent paths, owning file and directory resources, metadata, and operation policies. A policy value does not perform filesystem work; the associated operation applies it later. Consult each type's reference for its ownership and valid-state rules.

- [`vix::files::Path`](/docs/reference/files/types/path/): Represents a filesystem path.
- [`vix::files::File`](/docs/reference/files/types/file/): Provides controlled access to an open file.
- [`vix::files::OpenOptions`](/docs/reference/files/types/openoptions/): Configures how a file is opened.
- [`vix::files::ReadLimit`](/docs/reference/files/types/readlimit/): Defines the maximum number of bytes allowed in a read.
- [`vix::files::WriteOptions`](/docs/reference/files/types/writeoptions/): Configures destination handling for file writes.
- [`vix::files::CopyOptions`](/docs/reference/files/types/copyoptions/): Configures destination handling for file copying.
- [`vix::files::RenameOptions`](/docs/reference/files/types/renameoptions/): Configures replacement behavior for renaming.
- [`vix::files::RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/): Configures missing-path handling for recursive removal.
- [`vix::files::FileInfo`](/docs/reference/files/types/fileinfo/): Describes the metadata of a filesystem object.
- [`vix::files::DirectoryEntry`](/docs/reference/files/types/directoryentry/): Represents an entry discovered during directory iteration.
- [`vix::files::DirectoryIterator`](/docs/reference/files/types/directoryiterator/): Iterates over the entries of a directory.

## Source code

- [Files public headers: Type declarations](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files)

## Related documentation

- [Files Domain](/docs/domains/files/)
- [Files functions](/docs/reference/files/functions/)
