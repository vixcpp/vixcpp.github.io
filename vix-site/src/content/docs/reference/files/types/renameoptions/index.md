# vix::files::RenameOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class RenameOptions
{
public:
    RenameOptions() = delete;

    [[nodiscard]] static constexpr RenameOptions replace() noexcept;

    RenameOptions(const RenameOptions &) = default;

    RenameOptions(RenameOptions &&) noexcept = default;

    RenameOptions &operator=(const RenameOptions &) = default;

    RenameOptions &operator=(RenameOptions &&) noexcept = default;
};
```

Configures replacement behavior for renaming.

`RenameOptions` provides the explicit replacement policy used by [`rename_replace()`](/docs/reference/files/functions/rename_replace/). It owns no filesystem resource. Construction, copying, moving, and assignment do not access the filesystem.

The current API exposes one supported policy: replace().

Replacement remains subject to filesystem and platform restrictions.


## Public members

- [`RenameOptions`](/docs/reference/files/types/renameoptions/constructor/): Default construction is deleted.
- [`replace`](/docs/reference/files/types/renameoptions/replace/): Selects destination replacement semantics.
- [`operator=`](/docs/reference/files/types/renameoptions/assignment/): Copy and move assignment are defaulted.

## Example

```cpp
vix::files::RenameOptions options = vix::files::RenameOptions::replace();
```

Pass `options` to [`rename_replace()`](/docs/reference/files/functions/rename_replace/) when requesting destination replacement. The operation has no portable atomicity or durability guarantee; see [copying and renaming](/docs/domains/files/copying-and-renaming/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L458)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
