# vix::files::OpenOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class OpenOptions
{
public:
    OpenOptions() = delete;

    OpenOptions(const OpenOptions &) = default;

    OpenOptions(OpenOptions &&) noexcept = default;

    OpenOptions &operator=(const OpenOptions &) = default;

    OpenOptions &operator=(OpenOptions &&) noexcept = default;

    [[nodiscard]] static constexpr OpenOptions existing(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions open_or_create(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions create_new(FileAccess access) noexcept;
    [[nodiscard]] static constexpr OpenOptions truncate_existing() noexcept;
    [[nodiscard]] static constexpr OpenOptions create_or_truncate() noexcept;
    [[nodiscard]] static constexpr OpenOptions append_existing() noexcept;
    [[nodiscard]] static constexpr OpenOptions append_or_create() noexcept;

    [[nodiscard]] constexpr FileAccess access() const noexcept;
    [[nodiscard]] constexpr OpenDisposition disposition() const noexcept;
};
```

Configures how a file is opened.

`OpenOptions` combines a [`FileAccess`](/docs/reference/files/enums/fileaccess/) mode with an [`OpenDisposition`](/docs/reference/files/enums/opendisposition/) value. It owns these policy values and has no filesystem resource.

Use the named factory functions instead of constructing options manually.

Constructing and querying an option do not access the filesystem. [`open()`](/docs/reference/files/functions/open/) applies the policy when called and can fail because of permissions, filesystem state, or unsupported access combinations. The factory does not reserve a path or guarantee that opening will succeed. Concurrent reads and assignment of the same option object require synchronization.


## Public members

- [`OpenOptions`](/docs/reference/files/types/openoptions/constructor/): Default construction is deleted.
- [`operator=`](/docs/reference/files/types/openoptions/assignment/): Copy and move assignment are defaulted.
- [`existing`](/docs/reference/files/types/openoptions/existing/): Returns a policy for opening an existing file with the requested `FileAccess`, without creating or truncating it.
- [`open_or_create`](/docs/reference/files/types/openoptions/open_or_create/): Returns a policy for opening a file with the requested `FileAccess`, creating it if missing.
- [`create_new`](/docs/reference/files/types/openoptions/create_new/): Returns a policy for creating a file with the requested `FileAccess` only when its name is absent.
- [`truncate_existing`](/docs/reference/files/types/openoptions/truncate_existing/): Returns a write-only policy for opening and truncating an existing file.
- [`create_or_truncate`](/docs/reference/files/types/openoptions/create_or_truncate/): Returns a write-only policy for creating a file or truncating an existing one.
- [`append_existing`](/docs/reference/files/types/openoptions/append_existing/): Returns a write-only policy for opening an existing file for appending.
- [`append_or_create`](/docs/reference/files/types/openoptions/append_or_create/): Returns a write-only policy for opening a file for appending, creating it if missing.
- [`access`](/docs/reference/files/types/openoptions/access/): Returns the configured access mode.
- [`disposition`](/docs/reference/files/types/openoptions/disposition/): Returns the configured opening disposition.

## Example

```cpp
vix::files::OpenOptions options =
    vix::files::OpenOptions::existing(vix::files::FileAccess::read);
```

Pass `options` to `open()` to request read access to an existing file. The policy value does not open anything itself; see [opening files](/docs/domains/files/opening-files/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L126)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
