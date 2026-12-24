## Paths {#paths}

`vix::files::Path` represents a filesystem path. It owns its representation and can be copied, moved and assigned independently of any open file or directory. Include `<vix/files/Path.hpp>` when only path operations are needed, or `<vix/files/Files.hpp>` when the program also performs filesystem I/O.

Path manipulation is lexical. Constructing a path, joining two paths or extracting a filename does not open a file, resolve symbolic links or check permissions. The object named by a path is determined when a filesystem operation uses it.

### Constructing a path {#paths--constructing-a-path}

Use `Path::from_utf8()` to construct a path from application text. `Path` has no default constructor.

```cpp
static vix::Result<Path> from_utf8(std::string_view value);
```

The input must be valid UTF-8 and must not contain embedded NUL bytes. Invalid UTF-8 produces `errors::path_not_utf8`; an embedded NUL produces `errors::invalid_path`. On Windows, the text must also be convertible to the native wide-character path representation. A failed native conversion produces `errors::invalid_path`.

The function copies the supplied text into the returned `Path`. The original string need not remain alive. A successful conversion does not mean the name is accepted by the filesystem. Restrictions on component length, reserved names and other platform-specific naming rules may only become apparent when the path is used.

An empty string is accepted. `empty()` returns `true` for the resulting path, which is considered relative. An empty path is not the same as `.`; use `.` explicitly when referring to the current directory.

### Relative and absolute paths {#paths--relative-and-absolute-paths}

`is_absolute()` classifies the stored path according to the provider's rules. `is_relative()` is its logical inverse. Neither function accesses the filesystem or converts a relative path into an absolute one.

On POSIX, an absolute path starts with `/`, and backslashes are ordinary filename characters. The Windows provider recognizes paths starting with either separator, as well as drive letters followed by a colon and a separator.

| Path spelling | POSIX | Windows |
| --- | --- | --- |
| `data/report.txt` | Relative | Relative |
| `/data/report.txt` | Absolute | Absolute |
| `C:/data/report.txt` | Relative | Absolute |
| `C:report.txt` | Relative | Relative |
| `folder\report.txt` | Relative | Relative |

On Windows, the classification used by `is_absolute()` is not equivalent to requiring a fully qualified path. A path such as `\data\report.txt` starts at the root of the current drive, while `C:report.txt` is relative to the current directory for drive C. The classification alone does not establish independence from the process environment.

Relative paths are resolved when an operation such as `open()` or `info()` accesses the filesystem. `Path::from_utf8()` does not capture the working directory. If that directory changes, a subsequent operation using the same relative path may refer to a different object. Libraries used inside a larger application should account for the process-wide working directory when accepting relative paths.

### Joining and inspecting paths {#paths--joining-and-inspecting-paths}

`joined()` combines a path with a relative path and returns a new `Path`. Its argument must satisfy `is_relative()`; passing an absolute path is a contract violation and terminates the process. The operation does not create directories or check whether the result exists.

The following program constructs a path to a report and extracts its components. It does not access the filesystem and can run in an empty directory.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>

int main()
{
    using vix::files::Path;

    auto base = Path::from_utf8("reports");
    auto name = Path::from_utf8("annual.tar.gz");

    if (!base || !name)
    {
        return 1;
    }

    const auto path = base.value().joined(name.value());
    if (!vix::print("Path:", path.display()))
    {
        return 1;
    }

    if (auto parent = path.parent())
    {
        if (!vix::print("Parent:", parent->display()))
        {
            return 1;
        }
    }

    if (auto filename = path.filename())
    {
        if (!vix::print("Filename:", filename->display()))
        {
            return 1;
        }
    }

    if (auto extension = path.extension())
    {
        if (!vix::print("Extension:", extension->display()))
        {
            return 1;
        }
    }

    return 0;
}
```

```console
$ vix main.cpp
Path: reports/annual.tar.gz
Parent: reports
Filename: annual.tar.gz
Extension: .gz
```

`parent()`, `filename()` and `extension()` return `std::optional<Path>`, not strings. An empty optional means that the requested component is unavailable; it does not represent an I/O error. The extension includes its leading dot and is derived from the final filename component, not the contents of the file.

The current providers differ on some edge cases. For example, the POSIX implementation ignores trailing `/` characters when extracting a filename, so `folder/` has the filename `folder`. Windows delegates component extraction to `std::filesystem::path`, where a trailing separator may instead leave the filename empty. On POSIX, `extension()` currently returns `.` for `..`; the Windows implementation treats `..` as having no extension. Do not use these edge cases as a portable way to classify paths.

Windows also delegates joining to `std::filesystem::path`. A drive-relative operand can affect the root of the result instead of behaving like an ordinary child component. The `is_relative()` precondition does not promise that the result stays under the base path. Derived Windows paths use generic `/` separator spelling; construction from application text retains the supplied spelling.

### Lexical normalization and equality {#paths--lexical-normalization-and-equality}

`lexically_normal()` returns a new path with redundant separators and `.` or `..` components simplified according to the provider's lexical rules. It does not modify the original path.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Path.hpp>

int main()
{
    using vix::files::Path;

    auto original = Path::from_utf8("data/./cache/../config.json");
    auto expected = Path::from_utf8("data/config.json");
    if (!original || !expected)
    {
        return 1;
    }

    const auto normalized = original.value().lexically_normal();

    if (!vix::print(original.value().display()))
    {
        return 1;
    }
    if (!vix::print(normalized.display()))
    {
        return 1;
    }
    if (!vix::print(original.value() == expected.value()))
    {
        return 1;
    }
    return vix::print(normalized == expected.value()) ? 0 : 1;
}
```

```console
$ vix main.cpp
data/./cache/../config.json
data/config.json
false
true
```

Equality compares the stored representations. It does not account for filesystem case rules, alternate spellings, hard links or symbolic links. Normalization can make some spellings compare equal, but it is not a test of filesystem object identity.

Normalization is not necessarily semantics-preserving for filesystem access. The system may resolve an intermediate symbolic link before interpreting `..`, whereas lexical normalization has no knowledge of links. It may also simplify away components whose existence would otherwise be checked by the filesystem.

In the current POSIX implementation, normalization of an empty path produces `.`. Windows uses `std::filesystem::path::lexically_normal()`, which leaves an empty path empty. Check an empty input before normalization if the distinction matters to the application. Trailing separators and root spellings can also differ between providers.

### UTF-8 and diagnostic output {#paths--utf-8-and-diagnostic-output}

`to_utf8()` returns a `Result<std::string>` containing the stored path as UTF-8 when lossless conversion is possible. `display()` returns a diagnostic string, escaping bytes outside printable ASCII as `\xHH` using uppercase hexadecimal digits. Even a valid non-ASCII UTF-8 name is escaped byte by byte. Printable backslashes are not escaped, so this representation is not reversible and should not be used to reconstruct a path.

For example, a path constructed from the UTF-8 spelling of `café.txt` has the display representation `caf\xC3\xA9.txt`. `to_utf8()` instead returns the UTF-8 text itself.

On POSIX, directory enumeration can return native filenames that are not valid UTF-8. Such a `Path` remains usable with Files operations, subject to normal filesystem rules. Its `to_utf8()` fails with `errors::path_not_utf8`, while `display()` still produces printable diagnostic text. On Windows, the current directory iterator reports `errors::path_not_utf8` if a native entry cannot be converted to UTF-8; it does not return a path containing that unconvertible name.

The following program lists paths in an `entries` directory, using diagnostic output when a native name cannot be converted to UTF-8. Keeping the original `Path` avoids losing access to such a name.

```cpp
#include <vix/Print.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;

    auto root = Path::from_utf8("entries");
    if (!root)
    {
        return 1;
    }

    auto opened = iterate(root.value());
    if (!opened)
    {
        return 1;
    }

    auto iterator = opened.take();
    while (true)
    {
        auto next = iterator.next();
        if (!next)
        {
            return 1;
        }

        auto entry = next.take();
        if (!entry)
        {
            break;
        }

        const Path &path = entry->path();
        auto text = path.to_utf8();
        if (text)
        {
            if (!vix::print(text.value()))
            {
                return 1;
            }
        }
        else
        {
            if (!vix::print(path.display(), "(not UTF-8)"))
            {
                return 1;
            }
        }
    }

    auto closed = iterator.close();
    if (!closed)
    {
        return 1;
    }
    return 0;
}
```

```console
$ mkdir entries
$ printf sample > entries/name.txt
$ vix main.cpp
entries/name.txt
```

Use `display()` consistently instead if the output is intended for a diagnostic log where literal control bytes or ambiguous Unicode rendering are undesirable. Directory entry order is unspecified. See [Directories](/docs/domains/files/#directories) for the iterator's lifecycle and failure behavior.

### Paths and filesystem access {#paths--paths-and-filesystem-access}

A `Path` is not an authorization token or an open resource. Neither normalization nor joining proves that a filesystem operation is confined to a particular directory. Applications accepting paths from outside their trust boundary need an independent access policy and suitable filesystem isolation. The current Files interface does not provide a directory-relative capability or a sandbox.

Path conversion errors describe the representation of a name. Errors from subsequent operations describe what happened when the system attempted to use that name. These checks are independent: a valid path can be absent, inaccessible or refer to a different object at a later time. See [Opening files](/docs/domains/files/#opening-files) for the transition from a path to an owning `File`, and [Security considerations](/docs/domains/files/#security) for the limits of path-based checks.

Run complete examples on this page with `vix main.cpp` as described in [Getting started](/docs/domains/files/#getting-started). The Windows distinctions are based on provider source inspection and remain unverified by a native Windows run.

### Source code {#paths--source-code}

- [Path.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp) declares the owning path value and lexical operations.
- [FilesPosix.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp) and [FilesWindows.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp) implement provider-specific path behavior.

### Related documentation {#paths--related-documentation}

- [Path reference](/docs/reference/files/types/path/) defines each operation.
- [Security considerations](/docs/domains/files/#security) explains why lexical paths do not establish containment.
