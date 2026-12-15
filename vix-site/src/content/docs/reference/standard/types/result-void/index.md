# vix::Result<void>

**Header:** `<vix/Result.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
template <>
class Result<void>
{
public:
    Result() = delete;

    [[nodiscard]] static Result success() noexcept;

    Result(const Error &error);
    Result(Error &&error);

    Result(const Result &) = default;
    Result(Result &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<std::monostate, Error>>) = default;

    Result &operator=(const Result &) = delete;
    Result &operator=(Result &&) = delete;
    ~Result() = default;

    [[nodiscard]] explicit operator bool() const noexcept;

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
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
| Thread safety | Concurrent const reads of a stable result can observe its outcome; moving or destroying the same object during another access requires synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`success`](#success) | `static Result<void> success() noexcept`: Construct successful completion without a value. |
| [`construction`](#construction) | Construct failure from an error; copy and move construction are supported. |
| [`copy_move`](#copy-move) | Copy or move the stored outcome; assignment is deleted. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept`: True for success. |
| [`error`](#error) | The three reference-qualified overloads access failure; access on success terminates. |

## Member contracts

### Success

`static Result<void> success() noexcept`

Construct successful completion without a value.

### Construction

```cpp
Result(const Error &error);

Result(Error &&error);
```

Construct failure from an error; copy and move construction are supported.

### Copy Move

```cpp
Result(const Result &) = default;

Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<std::monostate, Error>>) = default;
```

Copying duplicates the active state and its error when present. Moving follows the stored alternative's move behavior.

### Operator Bool

`explicit operator bool() const noexcept`

True for success.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Access failure; access on success terminates.


## Special members

### Assignment

```cpp
Result &operator=(const Result &) = delete;

Result &operator=(Result &&) = delete;
```

Copy and move assignment are deleted.

### Destructor

`~Result() = default;`

Destroy the active state.

## Moved-from objects

A move transfers the active state or error into the destination. Do not depend on the error payload of the moved-from result; destroy it when finished. Assignment is unavailable.

## Example

```cpp
auto result = vix::Result<void>::success();
if (result)
{
    // The operation succeeded without returning a value.
}
```

This fragment constructs a result value. It does not execute an operation; see [results and errors](/docs/standard/results-errors/) for propagation patterns.

## Source code

- [Result.hpp: public void specialization and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp#L442)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
