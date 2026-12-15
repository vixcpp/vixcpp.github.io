# Files enumerations

[Files API reference](/docs/reference/files/)

- [`vix::files::FileAccess`](/docs/reference/files/enums/fileaccess/): Defines the permitted operations on an opened file.
- [`vix::files::OpenDisposition`](/docs/reference/files/enums/opendisposition/): Defines how a file is opened or created.
- [`vix::files::SeekOrigin`](/docs/reference/files/enums/seekorigin/): Defines the reference position for file seeking.
- [`vix::files::DestinationPolicy`](/docs/reference/files/enums/destinationpolicy/): Defines how an operation handles its destination.
- [`vix::files::MissingPathPolicy`](/docs/reference/files/enums/missingpathpolicy/): Defines how removal handles a missing target path.
- [`vix::files::FileType`](/docs/reference/files/enums/filetype/): Classifies a filesystem object.
- [`vix::files::DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/): Provides an approximate type for a directory entry.

The enum values configure operations or classify observed filesystem state. A type hint from directory iteration is less authoritative than a separate metadata query, and filesystem contents may change between either observation and a later operation.

## Source code

- [Options.hpp: access, opening, seeking, destination and missing-path policies](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp)
- [FileInfo.hpp: filesystem type and directory-entry hint enums](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/FileInfo.hpp)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Metadata and directory entries](/docs/domains/files/metadata/)
- [Opening files](/docs/domains/files/opening-files/)
