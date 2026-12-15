# vix::CompletionStatus

Declared in `<vix/Completion.hpp>`.

## Declaration

```cpp
enum class CompletionStatus { Success, Failure, Cancelled };
```

Terminal state of a `Completion`.

Exactly three enumerators are public: `Success`, `Failure`, and `Cancelled`. It is an outcome classification, not a pending-state flag.

## Contract

| Aspect | Behavior |
| --- | --- |
| Values | `Success` means a successful payload or value-free success; `Failure` means an `Error`; `Cancelled` means neither. |
| Meaning | All states are terminal. The enum does not encode pending work. |
| Inspection | Returned by `Completion<T>::status()` and `Completion<void>::status()`. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `CompletionStatus::Success` — A successful value or value-free success is present. |
| [`failure`](#failure) | `CompletionStatus::Failure` — An `Error` is present. |
| [`cancelled`](#cancelled) | `CompletionStatus::Cancelled` — Neither a value nor an error is present. |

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

For a complete compiled example, see [the completion and cancellation chapter](/docs/standard/completion-cancellation/).

## Source code

- [Completion.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
