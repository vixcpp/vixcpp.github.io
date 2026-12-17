# vix::files::CopyOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [CopyOptions](/docs/reference/files/types/copyoptions/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class CopyOptions
{
public:
    CopyOptions() = delete;

    [[nodiscard]] static constexpr CopyOptions create_new() noexcept;

    [[nodiscard]] static constexpr CopyOptions replace_existing() noexcept;

    [[nodiscard]] static constexpr CopyOptions create_or_replace() noexcept;

    CopyOptions(const CopyOptions &) = default;

    CopyOptions(CopyOptions &&) noexcept = default;

    CopyOptions &operator=(const CopyOptions &) = default;

    CopyOptions &operator=(CopyOptions &&) noexcept = default;

    [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};
```

Configures destination handling for file copying.

`CopyOptions` determines whether [`copy_file()`](/docs/reference/files/functions/copy_file/) must create a new destination or may replace an existing file. The object stores only a policy value. Constructing, copying, moving, and querying it do not access the filesystem. `copy_file()` takes it by value.

The policy is checked when `copy_file()` runs, so constructing `CopyOptions` does not reserve a destination. Vix 3.0.1 stages replacement bytes before publication; a failed transfer preserves a pre-existing destination. Concurrent path changes, publication failures and crash durability remain [separate limits](/docs/reference/files/functions/copy_file/).


## Public members

- [`CopyOptions`](/docs/reference/files/types/copyoptions/constructor/): Default construction is deleted.
- [`create_new`](/docs/reference/files/types/copyoptions/create_new/): Copies only when the destination is absent.
- [`replace_existing`](/docs/reference/files/types/copyoptions/replace_existing/): Copies over an existing destination.
- [`create_or_replace`](/docs/reference/files/types/copyoptions/create_or_replace/): Copies to a new or existing destination.
- [`operator=`](/docs/reference/files/types/copyoptions/assignment/): Copy and move assignment are defaulted.
- [`destination_policy`](/docs/reference/files/types/copyoptions/destination_policy/): Returns the selected destination policy.

## Example

```cpp
vix::files::CopyOptions options = vix::files::CopyOptions::create_new();
```

Pass `options` to `copy_file()` when an existing destination must be rejected. This policy does not make the copy atomic; see [copying and renaming](/docs/domains/files/copying-and-renaming/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/files/include/vix/files/Options.hpp#L398)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Copying and renaming](/docs/domains/files/copying-and-renaming/)
