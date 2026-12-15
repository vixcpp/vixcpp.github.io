# vix::Completion<T>

Declared in `<vix/Completion.hpp>`.

## Declaration

```cpp
template <typename T> class Completion;
```

A terminal success, failure, or cancellation outcome.

`T` follows the same payload restrictions as `Result<T>`. Completion is not a future. Wrong-state access and repeated `take()` terminate. After take, status remains `Success`; payload is consumed. Assignment is deleted.

## Contract

| Aspect | Behavior |
| --- | --- |
| Template parameter | `T` is non-void, non-reference, non-cv, non-array, and not `Error`; `Completion<void>` is a separate specialization. |
| State | Exactly one success value, failure `Error`, or cancellation marker. A `Result<T>` converts to success or failure only. |
| Return and lifetime | `value()` and `error()` borrow active storage in lvalue contexts; `take()` moves out the success payload once. |
| Preconditions | Inspect `status()` before state-specific access. Wrong-state or consumed access terminates. |
| Exceptions | Constructing or moving `T` follows `T` behavior; `take()` consumes before attempting the move. |
| Thread safety | Concurrent observation depends on the contained type; moving or destroying the same completion needs synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `Completion(const T&); Completion(T&&); Completion(const Error&); Completion(Error&&); Completion(const Result<T>&); Completion(Result<T>&&)` — Construct success or failure; conversion from `Result<T>` cannot produce cancellation. |
| [`cancelled`](#cancelled) | `static Completion<T> cancelled() noexcept` — Construct cancelled state without value or error. |
| [`copy_move`](#copy-move) | `Completion(const Completion&); Completion(Completion&&)` — Copy when payload permits, or move; assignment is deleted. |
| [`status`](#status) | `CompletionStatus status() const noexcept` — Inspect terminal state. |
| [`value`](#value) | `T& value() &; const T& value() const&; T&& value() &&` — Access success payload only. |
| [`take`](#take) | `T take()` — Move success payload out once. |
| [`error`](#error) | `Error& error() &; const Error& error() const&; Error&& error() &&` — Access failure error only. |

## Member contracts

### Construction

`Completion(const T&); Completion(T&&); Completion(const Error&); Completion(Error&&); Completion(const Result<T>&); Completion(Result<T>&&)`

Construct success or failure; conversion from `Result<T>` cannot produce cancellation.

### Cancelled

`static Completion<T> cancelled() noexcept`

Construct cancelled state without value or error.

### Copy Move

`Completion(const Completion&); Completion(Completion&&)`

Copy when payload permits, or move; assignment is deleted.

### Status

`CompletionStatus status() const noexcept`

Inspect terminal state.

### Value

`T& value() &; const T& value() const&; T&& value() &&`

Access success payload only.

### Take

`T take()`

Move success payload out once.

### Error

`Error& error() &; const Error& error() const&; Error&& error() &&`

Access failure error only.


## Special members

### Assignment

`operator=(const Completion<T>&) = delete; operator=(Completion<T>&&) = delete;`

Copy and move assignment are deleted.

### Destructor

`~Completion() = default;`

Destroy the active terminal state.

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
