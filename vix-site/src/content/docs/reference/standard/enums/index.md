# Standard enumerations

The public `CompletionStatus` enumeration classifies terminal operation outcomes.

- [`vix::CompletionStatus`](/docs/reference/standard/enums/completionstatus/): Terminal state of a `Completion`.

`Success`, `Failure`, and `Cancelled` are the three public enumerators. They classify a completed outcome; the enum has no pending value. Inspect the status before requesting a [`Completion`](/docs/reference/standard/types/completion/) value or error.

## Example

```cpp
if (completion.status() == vix::CompletionStatus::Cancelled)
{
    // This completion carries neither a value nor an Error.
}
```

Here `completion` is a `vix::Completion<int>`.

## Source code

- [Completion.hpp: enumeration and completion types](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Completion.hpp#L39)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
