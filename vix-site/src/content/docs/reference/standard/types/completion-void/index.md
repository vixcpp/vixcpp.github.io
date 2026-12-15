# vix::Completion<void>

Declared in `<vix/Completion.hpp>`.

## Declaration

```cpp
template <> class Completion<void>;
```

Terminal outcome without a success payload.

Success has no value to access. Failure owns an `Error`; cancellation owns neither. There is no default constructor or assignment.

## Contract

| Aspect | Behavior |
| --- | --- |
| State | `success()`, an `Error`, or `cancelled()` establish one terminal outcome. |
| Return | `status()` classifies the outcome. `error()` is available only for `Failure`. |
| Failure | Wrong-state error access terminates. There is no successful value. |
| Ownership | Failure owns its error; assignment is deleted. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `static Completion<void> success() noexcept` — Construct success. |
| [`cancelled`](#cancelled) | `static Completion<void> cancelled() noexcept` — Construct cancellation. |
| [`construction`](#construction) | `Completion(const Error&); Completion(Error&&); Completion(const Result<void>&); Completion(Result<void>&&)` — Construct failure or convert a result. |
| [`status`](#status) | `CompletionStatus status() const noexcept` — Inspect the terminal state. |
| [`error`](#error) | `Error& error() &; const Error& error() const&; Error&& error() &&` — Access only in failure state; otherwise terminates. |

## Member contracts

### Success

`static Completion<void> success() noexcept`

Construct success.

### Cancelled

`static Completion<void> cancelled() noexcept`

Construct cancellation.

### Construction

`Completion(const Error&); Completion(Error&&); Completion(const Result<void>&); Completion(Result<void>&&)`

Construct failure or convert a result.

### Status

`CompletionStatus status() const noexcept`

Inspect the terminal state.

### Error

`Error& error() &; const Error& error() const&; Error&& error() &&`

Access only in failure state; otherwise terminates.


## Special members

### Assignment

`operator=(const Completion<void>&) = delete; operator=(Completion<void>&&) = delete;`

Copy and move assignment are deleted.

### Destructor

`~Completion() = default;`

Destroy the terminal state.

## Moved-from objects

A move transfers the active stored value or error into the destination. Do not depend on the payload of the moved-from completion; destroy it when finished. Assignment is unavailable.

## Example

For a complete compiled example, see [the completion and cancellation chapter](/docs/standard/completion-cancellation/).

## Source code

- [Completion.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
