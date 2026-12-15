# vix::CompletionStatus

**Header:** `<vix/Completion.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
enum class CompletionStatus
{
    Success,
    Failure,
    Cancelled,
};
```

Terminal outcome classification of a [`Completion<T>`](/docs/reference/standard/types/completion/) or [`Completion<void>`](/docs/reference/standard/types/completion-void/).

Exactly three enumerators are public: `Success`, `Failure`, and `Cancelled`. It is an outcome classification, not a pending-state flag.

## Contract

| Aspect | Behavior |
| --- | --- |
| Values | `Success` means a successful payload or value-free success; `Failure` means an [`Error`](/docs/reference/standard/types/error/); `Cancelled` means neither. |
| Meaning | All states are terminal. The enum does not encode pending work. |
| Inspection | Returned by `Completion<T>::status()` and `Completion<void>::status()`. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `CompletionStatus::Success`: A successful value or value-free success is present. |
| [`failure`](#failure) | `CompletionStatus::Failure`: An `Error` is present. |
| [`cancelled`](#cancelled) | `CompletionStatus::Cancelled`: Neither a value nor an error is present. |

## Member contracts

### Success

`CompletionStatus::Success`

A successful value or value-free success is present.

### Failure

`CompletionStatus::Failure`

An `Error` is present.

### Cancelled

`CompletionStatus::Cancelled`

Neither a value nor an error is present.

## Example

Check the status before accessing a completion's value or error:

```cpp
if (completion.status() == vix::CompletionStatus::Success)
{
    // Use completion.value().
}
else if (completion.status() == vix::CompletionStatus::Failure)
{
    // Inspect completion.error().
}
else
{
    // The operation was cancelled; there is no value or error.
}
```

Here `completion` is a `vix::Completion<int>`. See [completion and cancellation](/docs/standard/completion-cancellation/) for the operation model.

## Source code

- [Completion.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp#L39)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
