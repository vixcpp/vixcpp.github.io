# vix::Error

Declared in `<vix/Error.hpp>`.

## Declaration

```cpp
class Error;
```

An owned diagnostic value for a recoverable operation failure.

An error always has an identity. Message and context strings are owned; returned views borrow the `Error`. A cause is owned through an immutable shared pointer and may be absent. Copying shares the cause and copies message/context. Vix-controlled diagnostic allocation exhaustion terminates. Concurrent const reads are safe; concurrent mutation or move of the same object requires synchronization.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Every error needs an `ErrorIdentity`; constructors optionally accept an owned message and nested cause. |
| Return and lifetime | `identity()` borrows the identity; `message()` and `contexts()` borrow storage in this object; `cause()` is nullable and non-owning. |
| Ownership | Messages and contexts are owned; copies share an immutable cause through shared ownership. |
| Failure and exceptions | Vix-controlled diagnostic allocation exhaustion terminates. Caller-side string construction follows ordinary C++ behavior. |
| Thread safety | Concurrent const reads of an immutable error are safe; moving or changing the same object requires synchronization. |
| Comparison | Inspect the identity for program logic. Message and context text are diagnostic details, not identity. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | `Error(ErrorIdentity); Error(ErrorIdentity, std::string); Error(ErrorIdentity, Error); Error(ErrorIdentity, std::string, Error)` — Construct with identity, optional message, and optional nested cause. |
| [`copy_move`](#copy-move) | `Error(const Error&); Error(Error&&); Error& operator=(const Error&); Error& operator=(Error&&)` — Copy or move an error and its diagnostic data. |
| [`identity`](#identity) | `const ErrorIdentity& identity() const noexcept` — Stable domain and code. |
| [`message`](#message) | `std::string_view message() const noexcept` — Borrow the diagnostic message; it may be empty. |
| [`has_message`](#has-message) | `bool has_message() const noexcept` — Whether a nonempty message exists. |
| [`cause`](#cause) | `const Error* cause() const noexcept` — Pointer to immutable cause, or null. |
| [`has_cause`](#has-cause) | `bool has_cause() const noexcept` — Whether a nested cause exists. |
| [`contexts`](#contexts) | `std::span<const Context> contexts() const noexcept` — Borrow the ordered context records. |
| [`with_context`](#with-context) | `Error with_context(Context) const&; Error with_context(Context) &&` — Return an enriched error without changing its identity. |

## Member contracts

### Construction

`Error(ErrorIdentity); Error(ErrorIdentity, std::string); Error(ErrorIdentity, Error); Error(ErrorIdentity, std::string, Error)`

Construct with identity, optional message, and optional nested cause.

### Copy Move

`Error(const Error&); Error(Error&&); Error& operator=(const Error&); Error& operator=(Error&&)`

Copy or move an error and its diagnostic data.

### Identity

`const ErrorIdentity& identity() const noexcept`

Stable domain and code.

### Message

`std::string_view message() const noexcept`

Borrow the diagnostic message; it may be empty.

### Has Message

`bool has_message() const noexcept`

Whether a nonempty message exists.

### Cause

`const Error* cause() const noexcept`

Pointer to immutable cause, or null.

### Has Cause

`bool has_cause() const noexcept`

Whether a nested cause exists.

### Contexts

`std::span<const Context> contexts() const noexcept`

Borrow the ordered context records.

### With Context

`Error with_context(Context) const&; Error with_context(Context) &&`

Return an enriched error without changing its identity.


## Special members

### Destructor

`~Error() = default;`

Destroy owned message and contexts and release shared cause ownership.

## Example

For a complete compiled example, see [the results and errors chapter](/docs/standard/results-errors/).

## Source code

- [Error.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
