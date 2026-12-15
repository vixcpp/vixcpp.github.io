# vix::Result<T>

Declared in `<vix/Result.hpp>`.

## Declaration

```cpp
template <typename T> class Result;
```

A success value or an operational `Error`.

`T` must be a non-void, non-reference, non-cv, non-array type other than `Error`. No default constructor or assignment. Copy construction is available when `T` can be copied. A move-only `T` is supported. Invalid state access and second `take()` terminate. `take()` marks the value consumed before moving; a throwing move cannot be retried.

## Contract

| Aspect | Behavior |
| --- | --- |
| Template parameter | `T` is an ordinary unqualified, non-reference, non-array, non-void type other than `Error`; it may be move-only. |
| State | Exactly one active `T` or `Error`. Boolean conversion checks success; it does not check whether `take()` already consumed the payload. |
| Return and lifetime | Lvalue accessors borrow the contained object. Rvalue accessors expose an rvalue reference. `take()` returns a moved `T` once. |
| Preconditions | Use `value()` or `take()` only for an unconsumed success; use `error()` only for failure. |
| Failure and exceptions | Wrong-state or consumed access terminates. Construction and moving `T` follow its exception behavior; a throwing `take()` cannot be retried. |
| Thread safety | Concurrent const observation requires `T` and `Error` to be safely observable; moving or destroying the same result needs synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `Result(const T&); Result(T&&); Result(const Error&); Result(Error&&)` — Construct exactly one success value or failure error. |
| [`copy_move`](#copy-move) | `Result(const Result&); Result(Result&&)` — Copy when the payload permits; move transfers stored state. Assignment is deleted. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept` — True for success, including after a value has been taken. |
| [`value`](#value) | `T& value() &; const T& value() const&; T&& value() &&` — Borrow or move the successful value; wrong-state or consumed access terminates. |
| [`take`](#take) | `T take()` — Move a successful value out once. |
| [`error`](#error) | `Error& error() &; const Error& error() const&; Error&& error() &&` — Access the failure error; success-state access terminates. |

## Member contracts

### Construction

`Result(const T&); Result(T&&); Result(const Error&); Result(Error&&)`

Construct exactly one success value or failure error.

### Copy Move

`Result(const Result&); Result(Result&&)`

Copy when the payload permits; move transfers stored state. Assignment is deleted.

### Operator Bool

`explicit operator bool() const noexcept`

True for success, including after a value has been taken.

### Value

`T& value() &; const T& value() const&; T&& value() &&`

Borrow or move the successful value; wrong-state or consumed access terminates.

### Take

`T take()`

Move a successful value out once.

### Error

`Error& error() &; const Error& error() const&; Error&& error() &&`

Access the failure error; success-state access terminates.


## Special members

### Destructor

`~Result() = default;`

Destroy the active value or error.

## Moved-from objects

A move transfers the active stored value or error into the destination. Do not depend on the payload of the moved-from result; destroy it when finished. Assignment is unavailable.

## Example

For a complete compiled example, see [the results and errors chapter](/docs/standard/results-errors/).

## Source code

- [Result.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
