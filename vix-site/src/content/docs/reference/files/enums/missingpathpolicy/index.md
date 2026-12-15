# vix::files::MissingPathPolicy

[API Reference](/docs/reference/) / [Files](/docs/reference/files/) / [Enumerations](/docs/reference/files/enums/)

Declared in `<vix/files/Options.hpp>`

```cpp
enum class MissingPathPolicy
{
    error, ///< Report an error when the target is missing.
    ignore ///< Treat a missing target as successful removal.
};
```

Defines how removal handles a missing target path.

## Values

- <a id="error"></a>`MissingPathPolicy::error`: Report an error when the target is missing. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L94)
- <a id="ignore"></a>`MissingPathPolicy::ignore`: Treat a missing target as successful removal. [Source](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L95)

## Example

The named option factory chooses the missing-target behavior:

```cpp
const auto options = vix::files::RemoveTreeOptions::ignore_missing();

if (options.missing_path_policy() == vix::files::MissingPathPolicy::ignore)
{
    // An already-missing target is accepted by remove_tree().
}
```

Other removal failures are still errors. See [RemoveTreeOptions](/docs/reference/files/types/removetreeoptions/).

## Source code

- [Options.hpp: Declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/files/include/vix/files/Options.hpp#L92)

## Related documentation

- [Files API reference](/docs/reference/files/)
