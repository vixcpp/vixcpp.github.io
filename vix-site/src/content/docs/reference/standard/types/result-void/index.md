# vix::Result<void>

Declared in `<vix/Result.hpp>`.

## Declaration

```cpp
template <> class Result<void>;
```

Success without a payload, or an operational `Error`.

There is no `value()` or `take()`. No default constructor or assignment. The error must be read only after a false boolean check.

## Contract

| Aspect | Behavior |
| --- | --- |
| State | `success()` constructs success; an `Error` constructs failure. |
| Return | Boolean conversion is true for success. `error()` borrows or moves the failure object. |
| Preconditions | Call `error()` only when the result is false. |
| Failure | Wrong-state access terminates; there is no successful value to take. |
| Ownership | A failed result owns its `Error`; no assignment is available. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `static Result<void> success() noexcept` — Construct successful completion without a value. |
| [`construction`](#construction) | `Result(const Error&); Result(Error&&)` — Construct failure from an error; copy and move construction are supported. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept` — True for success. |
| [`error`](#error) | `Error& error() &; const Error& error() const&; Error&& error() &&` — Access failure; access on success terminates. |

## Member contracts

### Success

`static Result<void> success() noexcept`

Construct successful completion without a value.

### Construction

`Result(const Error&); Result(Error&&)`

Construct failure from an error; copy and move construction are supported.

### Operator Bool

`explicit operator bool() const noexcept`

True for success.

### Error

`Error& error() &; const Error& error() const&; Error&& error() &&`

Access failure; access on success terminates.


## Special members

### Assignment

`operator=(const Result<void>&) = delete; operator=(Result<void>&&) = delete;`

Copy and move assignment are deleted.

### Destructor

`~Result() = default;`

Destroy the active state.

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
