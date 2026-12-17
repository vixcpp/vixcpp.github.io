# vix::files::RemoveTreeOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class RemoveTreeOptions
{
public:
    RemoveTreeOptions() = delete;

    [[nodiscard]] static constexpr RemoveTreeOptions require_existing() noexcept;

    [[nodiscard]] static constexpr RemoveTreeOptions ignore_missing() noexcept;

    RemoveTreeOptions(const RemoveTreeOptions &) = default;

    RemoveTreeOptions(RemoveTreeOptions &&) noexcept = default;

    RemoveTreeOptions &operator=(const RemoveTreeOptions &) = default;

    RemoveTreeOptions &operator=(RemoveTreeOptions &&) noexcept = default;

    [[nodiscard]] constexpr MissingPathPolicy missing_path_policy() const noexcept;
};
```

Configures missing-path handling for recursive removal.

`RemoveTreeOptions` controls how [`remove_tree()`](/docs/reference/files/functions/remove_tree/) treats an absent root path. It owns a small policy value, not a filesystem resource, and does not inspect the path when constructed.

It does not change the recursive nature of removal.

`remove_tree()` is destructive. These options do not provide recovery, rollback, or transactional guarantees. The current implementation has additional [recursive-removal correctness limits](/docs/reference/files/functions/remove_tree/). Coordinate assignment and reads of one options object under ordinary C++ rules.


## Public members

- [`RemoveTreeOptions`](/docs/reference/files/types/removetreeoptions/constructor/): Default construction is deleted.
- [`require_existing`](/docs/reference/files/types/removetreeoptions/require_existing/): Requires the target path to exist.
- [`ignore_missing`](/docs/reference/files/types/removetreeoptions/ignore_missing/): Ignores an already-missing target path.
- [`operator=`](/docs/reference/files/types/removetreeoptions/assignment/): Copy and move assignment are defaulted.
- [`missing_path_policy`](/docs/reference/files/types/removetreeoptions/missing_path_policy/): Returns the configured missing-path policy.

## Example

```cpp
vix::files::RemoveTreeOptions options =
    vix::files::RemoveTreeOptions::require_existing();
```

Pass `options` to `remove_tree()` when an absent target must be reported. The operation remains destructive; see [removing](/docs/domains/files/removing/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L509)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Removing](/docs/domains/files/removing/)
