# vix::files::RenameOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RenameOptions](/docs/reference/files/types/renameoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
class RenameOptions;
```

Configures replacement behavior for renaming.

RenameOptions provides the explicit replacement policy used by rename_replace().

The current API exposes one supported policy: replace().

Replacement remains subject to filesystem and platform restrictions.


## Public members

- [`RenameOptions`](/docs/reference/files/types/renameoptions/constructor/) — Default construction is deleted.
- [`replace`](/docs/reference/files/types/renameoptions/replace/) — Selects destination replacement semantics.
- [`operator=`](/docs/reference/files/types/renameoptions/assignment/) — Copy and move assignment are defaulted.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L458)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
