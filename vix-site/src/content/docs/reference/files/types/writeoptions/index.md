# vix::files::WriteOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
class WriteOptions;
```

Configures destination handling for file writes.

WriteOptions controls whether write_all() and write_utf8() create or replace a destination file.

Replacing a file is not a transactional operation. A failed write may leave partially written contents.


## Public members

- [`WriteOptions`](/docs/reference/files/types/writeoptions/constructor/) — Default construction is deleted.
- [`create_new`](/docs/reference/files/types/writeoptions/create_new/) — Requires the destination file to be absent.
- [`replace_existing`](/docs/reference/files/types/writeoptions/replace_existing/) — Replaces the contents of an existing file.
- [`create_or_replace`](/docs/reference/files/types/writeoptions/create_or_replace/) — Creates or replaces the destination file.
- [`operator=`](/docs/reference/files/types/writeoptions/assignment/) — Copy and move assignment are defaulted.
- [`destination_policy`](/docs/reference/files/types/writeoptions/destination_policy/) — Returns the selected destination policy.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L328)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
