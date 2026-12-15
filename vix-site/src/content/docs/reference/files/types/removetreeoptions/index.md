# vix::files::RemoveTreeOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

```cpp
class RemoveTreeOptions;
```

Configures missing-path handling for recursive removal.

RemoveTreeOptions controls how remove_tree() behaves when its target path does not exist.

It does not change the recursive nature of removal.

remove_tree() is destructive. These options do not provide recovery, rollback, or transactional guarantees.


## Public members

- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/constructor/) — Default construction is deleted.
- [`require_existing`](/docs/reference/files/types/removetreeoptions/require_existing/) — Requires the target path to exist.
- [`ignore_missing`](/docs/reference/files/types/removetreeoptions/ignore_missing/) — Ignores an already-missing target path.
- [`operator=`](/docs/reference/files/types/removetreeoptions/assignment/) — Copy and move assignment are defaulted.
- [`missing_path_policy`](/docs/reference/files/types/removetreeoptions/missing_path_policy/) — Returns the configured missing-path policy.

## Source code

- [Options.hpp — Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L509)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
