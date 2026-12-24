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

Exactly three enumerators are public: `Success`, `Failure`, and `Cancelled`. This strongly typed classification is not a pending-state flag, process exit code, or stable numeric serialization format. Compare named enumerators or handle all three in a `switch` without a catch-all branch.

## Contract

| Aspect | Behavior |
| --- | --- |
| Values | `Success` means the operation succeeded, with a payload in `Completion<T>` before consumption or no payload in `Completion<void>`; `Failure` contains an [`Error`](/docs/reference/standard/types/error/); `Cancelled` contains neither. |
| Meaning | All states are terminal. The enum does not encode pending work. |
| Inspection | Returned by `Completion<T>::status()` and `Completion<void>::status()`. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `CompletionStatus::Success`: The operation succeeded; a `Completion<T>` payload may already have been consumed. |
| [`failure`](#failure) | `CompletionStatus::Failure`: An `Error` is present. |
| [`cancelled`](#cancelled) | `CompletionStatus::Cancelled`: Neither a value nor an error is present. |

## Member contracts

### Success

`CompletionStatus::Success`

A successful operation reached its objective. `Completion<T>` has a payload unless it was subsequently consumed; `Completion<void>` has no payload. The status remains `Success` after `take()`.

### Failure

`CompletionStatus::Failure`

An operational [`Error`](/docs/reference/standard/types/error/) is present and can be accessed through `error()`. This status does not describe a C++ exception or contract violation.

### Cancelled

`CompletionStatus::Cancelled`

Neither a value nor an Error is present. The operation's cancellation policy determines which side effects may remain. This enumerator does not request cancellation of running work.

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

Here `completion` is a `vix::Completion<int>`. See [completion and cancellation](/docs/standard/completion/) for the operation model.

## Source code

- [Completion.hpp: public declaration and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Completion.hpp#L39)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion/)
