# vix::files::WriteOptions

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [WriteOptions](/docs/reference/files/types/writeoptions/)

Declared in `<vix/files/Options.hpp>`

Public interface excerpt; inline bodies and private state are omitted.

```cpp
class WriteOptions
{
public:
    WriteOptions() = delete;

    [[nodiscard]] static constexpr WriteOptions create_new() noexcept;

    [[nodiscard]] static constexpr WriteOptions replace_existing() noexcept;

    [[nodiscard]] static constexpr WriteOptions create_or_replace() noexcept;

    WriteOptions(const WriteOptions &) = default;

    WriteOptions(WriteOptions &&) noexcept = default;

    WriteOptions &operator=(const WriteOptions &) = default;

    WriteOptions &operator=(WriteOptions &&) noexcept = default;

    [[nodiscard]] constexpr DestinationPolicy destination_policy() const noexcept;
};
```

Configures destination handling for file writes.

`WriteOptions` controls whether [`write_all()`](/docs/reference/files/functions/write_all/) and [`write_utf8()`](/docs/reference/files/functions/write_utf8/) create or replace a destination file. It owns only a policy value and performs no filesystem work when constructed or inspected.

Replacing a file is not a transactional operation. A failed write may leave partially written contents.

The operation applies the policy when it opens the destination, so a previously constructed option does not reserve a path. Distinct option objects are independent; synchronize assignment with other access to the same object.


## Public members

- [`WriteOptions`](/docs/reference/files/types/writeoptions/constructor/): Default construction is deleted.
- [`create_new`](/docs/reference/files/types/writeoptions/create_new/): Requires the destination file to be absent.
- [`replace_existing`](/docs/reference/files/types/writeoptions/replace_existing/): Replaces the contents of an existing file.
- [`create_or_replace`](/docs/reference/files/types/writeoptions/create_or_replace/): Creates or replaces the destination file.
- [`operator=`](/docs/reference/files/types/writeoptions/assignment/): Copy and move assignment are defaulted.
- [`destination_policy`](/docs/reference/files/types/writeoptions/destination_policy/): Returns the selected destination policy.

## Example

```cpp
vix::files::WriteOptions options =
    vix::files::WriteOptions::create_new();
```

Pass `options` to `write_all()` when an existing destination should be rejected. Policy construction does not write data; see [writing files](/docs/domains/files/writing-files/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L328)

## Related documentation

- [Files API reference](/docs/reference/files/)
- [Writing files](/docs/domains/files/writing-files/)
