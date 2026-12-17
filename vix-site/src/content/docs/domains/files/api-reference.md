# API reference

The [Files symbol reference](/docs/reference/files/) provides individual pages for the public functions, types, methods, policy factories, enumerations and error identities. Each page gives the exact declaration from the audited source revision and links to its header. Function and method pages link to provider implementations where the implementation is out of line.

Start with the [function index](/docs/reference/files/functions/) when you know the operation, or the [type index](/docs/reference/files/types/) when you have a `Path`, `File`, policy or directory iterator. The [enumeration index](/docs/reference/files/enums/) gives each value a stable address. The [error identity index](/docs/reference/files/errors/) lists all 29 identities by qualified name and code.

## Public headers

| Header | Main declarations |
| --- | --- |
| `<vix/files/Files.hpp>` | [Filesystem functions](/docs/reference/files/functions/); includes the other public Files headers |
| `<vix/files/Path.hpp>` | [`Path`](/docs/reference/files/types/path/) |
| `<vix/files/File.hpp>` | [`File`](/docs/reference/files/types/file/) |
| `<vix/files/Options.hpp>` | [`OpenOptions`](/docs/reference/files/types/openoptions/), [`ReadLimit`](/docs/reference/files/types/readlimit/), [`WriteOptions`](/docs/reference/files/types/writeoptions/), [`CopyOptions`](/docs/reference/files/types/copyoptions/), [`RenameOptions`](/docs/reference/files/types/renameoptions/), [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/) and [policy enumerations](/docs/reference/files/enums/) |
| `<vix/files/FileInfo.hpp>` | [`FileInfo`](/docs/reference/files/types/fileinfo/), [`DirectoryEntry`](/docs/reference/files/types/directoryentry/), [`FileType`](/docs/reference/files/enums/filetype/) and [`DirectoryEntryTypeHint`](/docs/reference/files/enums/directoryentrytypehint/) |
| `<vix/files/DirectoryIterator.hpp>` | [`DirectoryIterator`](/docs/reference/files/types/directoryiterator/) |
| `<vix/files/Errors.hpp>` | [Files error identities](/docs/reference/files/errors/) |

The two headers under `vix/files/detail/` serve internal integration and are excluded from the installed public header set. Files requires C++20 and Vix Standard. The native Toolchain uses the installed SDK; external CMake consumers link its exported `vix::vix_files` target. The source build also provides a `vix::files` alias. See [Getting started](/docs/domains/files/getting-started/) and [Platform support](/docs/domains/files/platform-support/) for the distinct workflows.

## Reading the reference

Functions that return [`vix::Result`](/docs/standard/results-errors/) can report operational failures. A failed result does not generally imply rollback. A violated object precondition can terminate the process. Policy factories construct values; filesystem changes occur when an operation such as [`open()`](/docs/reference/files/functions/open/) or [`write_all()`](/docs/reference/files/functions/write_all/) applies them.

The reference is pinned to published Vix 3.0.1 source commit `bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c`. Check the revision of an installed SDK before assuming that it has the same declarations. [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) records current limits and historical version differences. [Files overview](/docs/domains/files/) returns to the conceptual chapters.

## Source code

- [Files.hpp](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Files.hpp) declares the namespace operations and includes the other public Files headers.
- [Files CMake configuration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/CMakeLists.txt) defines the library and its exported target.

## Related documentation

- [Getting started](/docs/domains/files/getting-started/) introduces the public operations.
- [Guarantees and limitations](/docs/domains/files/guarantees-and-limitations/) explains current contracts and remaining limits; affected references retain the Vix 3.0.0 history.
