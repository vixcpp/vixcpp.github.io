# vix::files::CopyOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
class CopyOptions;
```

Configures destination handling for file copying.

CopyOptions determines whether copy_file() must create a new destination or may replace an existing file.

Copying is not guaranteed to be atomic. A failed copy may leave a partially written destination.


## Public members

- [`CopyOptions`](/docs/reference/files/types/copyoptions/constructor/) — Default construction is deleted.
- [`create_new`](/docs/reference/files/types/copyoptions/create_new/) — Copies only when the destination is absent.
- [`replace_existing`](/docs/reference/files/types/copyoptions/replace_existing/) — Copies over an existing destination.
- [`create_or_replace`](/docs/reference/files/types/copyoptions/create_or_replace/) — Copies to a new or existing destination.
- [`operator=`](/docs/reference/files/types/copyoptions/assignment/) — Copy and move assignment are defaulted.
- [`destination_policy`](/docs/reference/files/types/copyoptions/destination_policy/) — Returns the selected destination policy.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L398)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
