# vix::files::DestinationPolicy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/Options.hpp>`

```cpp
enum class DestinationPolicy
{
    create_new,       ///< Require the destination not to exist.
    replace_existing, ///< Require and replace an existing destination.
    create_or_replace ///< Create if missing or replace if present.
};
```

Defines how an operation handles its destination.

Used by WriteOptions and CopyOptions to control whether an existing destination may be replaced.

Replacement does not imply atomic file updates.

## Values

- <a id="create_new"></a>`DestinationPolicy::create_new`: Require the destination not to exist. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L82)
- <a id="replace_existing"></a>`DestinationPolicy::replace_existing`: Require and replace an existing destination. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L83)
- <a id="create_or_replace"></a>`DestinationPolicy::create_or_replace`: Create if missing or replace if present. [Source](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L84)

## Example

Use a named option factory so the selected policy remains explicit:

```cpp
const auto options = vix::files::WriteOptions::create_new();

if (options.destination_policy() == vix::files::DestinationPolicy::create_new)
{
    // A write using these options requires an absent destination.
}
```

[WriteOptions](/docs/reference/files/types/writeoptions/) and [CopyOptions](/docs/reference/files/types/copyoptions/) select this policy.

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/files/include/vix/files/Options.hpp#L80)

## Related documentation

- [Files API reference](/docs/reference/files/)
