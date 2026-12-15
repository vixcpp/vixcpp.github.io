# vix::files::OpenOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [OpenOptions](/docs/reference/files/types/openoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
class OpenOptions;
```

Configures how a file is opened.

OpenOptions combines a FileAccess mode with an OpenDisposition.

Use the named factory functions instead of constructing options manually.

Opening a file can fail because of permissions, filesystem state, or unsupported access combinations.


## Public members

- [`OpenOptions`](/docs/reference/files/types/openoptions/constructor/) — Default construction is deleted.
- [`operator=`](/docs/reference/files/types/openoptions/assignment/) — Copy and move assignment are defaulted.
- [`existing`](/docs/reference/files/types/openoptions/existing/) — Returns a policy for opening an existing file with the requested `FileAccess`, without creating or truncating it.
- [`open_or_create`](/docs/reference/files/types/openoptions/open_or_create/) — Returns a policy for opening a file with the requested `FileAccess`, creating it if missing.
- [`create_new`](/docs/reference/files/types/openoptions/create_new/) — Returns a policy for creating a file with the requested `FileAccess` only when its name is absent.
- [`truncate_existing`](/docs/reference/files/types/openoptions/truncate_existing/) — Returns a write-only policy for opening and truncating an existing file.
- [`create_or_truncate`](/docs/reference/files/types/openoptions/create_or_truncate/) — Returns a write-only policy for creating a file or truncating an existing one.
- [`append_existing`](/docs/reference/files/types/openoptions/append_existing/) — Returns a write-only policy for opening an existing file for appending.
- [`append_or_create`](/docs/reference/files/types/openoptions/append_or_create/) — Returns a write-only policy for opening a file for appending, creating it if missing.
- [`access`](/docs/reference/files/types/openoptions/access/) — Returns the configured access mode.
- [`disposition`](/docs/reference/files/types/openoptions/disposition/) — Returns the configured opening disposition.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L126)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Opening files](/docs/domains/files/opening-files/)
