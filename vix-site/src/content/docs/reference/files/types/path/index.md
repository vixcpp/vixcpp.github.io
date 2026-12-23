# vix::files::Path

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Path](/docs/reference/files/types/path/)

Declared in `<vix/files/Path.hpp>`

```cpp
class Path
{
public:
    Path() = delete;

    Path(const Path&);

    Path(Path&&) noexcept;

    Path& operator=(const Path&);

    Path& operator=(Path&&) noexcept;

    ~Path() = default;

    [[nodiscard]] static vix::Result<Path> from_utf8(std::string_view value);
    [[nodiscard]] vix::Result<std::string> to_utf8() const;
    [[nodiscard]] std::string display() const;
    [[nodiscard]] bool empty() const noexcept;
    [[nodiscard]] bool is_absolute() const noexcept;
    [[nodiscard]] bool is_relative() const noexcept;
    [[nodiscard]] Path lexically_normal() const;
    [[nodiscard]] Path joined(const Path& relative) const;
    [[nodiscard]] std::optional<Path> parent() const;
    [[nodiscard]] std::optional<Path> filename() const;
    [[nodiscard]] std::optional<Path> extension() const;
    friend bool operator==(const Path&, const Path&) noexcept;
    friend bool operator!=(const Path&, const Path&) noexcept;

private:
    // Owned path representation and implementation access omitted from this excerpt.
};
```

Represents a filesystem path.

`Path` stores a path value for the supported provider and exposes lexical operations. Its interpretation depends on platform path rules; the same text need not identify the same object on every operating system.

It supports:

- Creating paths from UTF-8 strings.

- Converting paths to UTF-8 or display text.

- Checking absolute and relative paths.

- Joining paths.

- Normalizing path components.

- Extracting parent directories, filenames and extensions.

Use from_utf8() to create a Path from application text.

**Path operations.** Path manipulation is lexical.

Operations such as joined(), parent(), filename(), and lexically_normal() do not require a file or directory to exist.

They do not access the filesystem to resolve symbolic links or verify path existence.

**Platform behavior.** Path interpretation follows the supported platform's filesystem conventions.

Absolute path detection, separators and lexical normalization may differ between POSIX and Windows.

**Ownership.** Path is a value type supporting copying and moving. It owns its path representation.

A `Path` is not a filesystem capability or a security boundary. Lexical normalization does not guarantee that a path remains within a particular directory. Distinct instances can be used independently; synchronize assignment or destruction with other accesses to the same instance.


## Public members

- [`Path`](/docs/reference/files/types/path/constructor/): Default construction is not supported.
- [`operator=`](/docs/reference/files/types/path/assignment/): Copies another path into this path.
- [`~Path`](/docs/reference/files/types/path/destructor/): Destroys the path.
- [`from_utf8`](/docs/reference/files/types/path/from_utf8/): Creates a path from UTF-8 text.
- [`to_utf8`](/docs/reference/files/types/path/to_utf8/): Converts the path to UTF-8 text.
- [`display`](/docs/reference/files/types/path/display/): Returns a printable representation of the path.
- [`empty`](/docs/reference/files/types/path/empty/): Checks whether the path is empty.
- [`is_absolute`](/docs/reference/files/types/path/is_absolute/): Checks whether the path is absolute.
- [`is_relative`](/docs/reference/files/types/path/is_relative/): Checks whether the path is relative.
- [`lexically_normal`](/docs/reference/files/types/path/lexically_normal/): Returns a lexically normalized path.
- [`joined`](/docs/reference/files/types/path/joined/): Joins this path with a relative path.
- [`parent`](/docs/reference/files/types/path/parent/): Returns the parent portion of the path.
- [`filename`](/docs/reference/files/types/path/filename/): Returns the filename portion of the path.
- [`extension`](/docs/reference/files/types/path/extension/): Returns the filename extension.
- [`operator==`](/docs/reference/files/types/path/equality/): Compares two paths for equality.
- [`operator!=`](/docs/reference/files/types/path/inequality/): Compares two paths for inequality.

## Example

Lexical normalization changes path components without accessing the filesystem:

```cpp
auto parsed = vix::files::Path::from_utf8("notes/../draft.txt");

if (parsed)
{
    const auto normalized = parsed.value().lexically_normal();
    const auto text = normalized.to_utf8();
    // Check text before using it as a filesystem path.
}
```

Normalization alone does not establish that the path is confined to a directory. See [paths](/docs/domains/files/paths/) for complete examples.

## Source code

- [Path.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Path.hpp#L92)
- [FilesPosix.cpp: POSIX path rules](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesPosix.cpp#L149)
- [FilesWindows.cpp: Windows path rules](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/src/FilesWindows.cpp#L201)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Paths](/docs/domains/files/paths/)
