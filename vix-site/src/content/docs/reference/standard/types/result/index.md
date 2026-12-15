# vix::Result<T>

**Header:** `<vix/Result.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
template <typename T>
class Result
{
public:
    Result() = delete;

    Result(const T &value);
    Result(T &&value);
    Result(const Error &error);
    Result(Error &&error);

    Result(const Result &) = default;
    Result(Result &&) noexcept(
        std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;

    Result &operator=(const Result &) = delete;
    Result &operator=(Result &&) = delete;
    ~Result() = default;

    [[nodiscard]] explicit operator bool() const noexcept;

    [[nodiscard]] T &value() &;
    [[nodiscard]] const T &value() const &;
    [[nodiscard]] T &&value() &&;
    [[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

A success value or an operational `Error`.

`T` must be a non-void, non-reference, non-cv, non-array type other than `Error`. No default constructor or assignment. Copy construction is available when `T` can be copied. A move-only `T` is supported. Invalid state access and second `take()` terminate. `take()` marks the value consumed before moving; a throwing move cannot be retried.

## Contract

| Aspect | Behavior |
| --- | --- |
| Template parameter | `T` is an ordinary unqualified, non-reference, non-array, non-void type other than `Error`; it may be move-only. |
| State | Exactly one active `T` or `Error`. Boolean conversion checks success; it does not check whether `take()` already consumed the payload. |
| Return and lifetime | Lvalue accessors borrow the contained object. Rvalue `value()` exposes a reference and marks the payload consumed. `take()` returns a moved `T` once. |
| Preconditions | Use `value()` or `take()` only for an unconsumed success; use `error()` only for failure. |
| Failure and exceptions | Wrong-state or consumed access terminates. Construction and moving `T` follow its exception behavior; a throwing `take()` cannot be retried. |
| Thread safety | Concurrent const observation requires `T` and `Error` to be safely observable; moving or destroying the same result needs synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | Construct exactly one success value or failure error. |
| [`copy_move`](#copy-move) | Copy when the payload permits; move transfers stored state. Assignment is deleted. |
| [`operator_bool`](#operator-bool) | `explicit operator bool() const noexcept`: True for success, including after a value has been taken. |
| [`value`](#value) | The three reference-qualified overloads borrow or consume the successful value; wrong-state or consumed access terminates. |
| [`take`](#take) | `T take()`: Move a successful value out once. |
| [`error`](#error) | The three reference-qualified overloads access the failure error; success-state access terminates. |

## Member contracts

### Construction

```cpp
Result(const T &value);
Result(T &&value);
Result(const Error &error);
Result(Error &&error);
```

Construct exactly one success value or failure error.

### Copy Move

```cpp
Result(const Result &) = default;

Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;
```

Copy when the payload permits; move transfers stored state. Assignment is deleted.

### Operator Bool

`explicit operator bool() const noexcept`

True for success, including after a value has been taken.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

Borrow or move the successful value; wrong-state or consumed access terminates.

### Take

`T take() noexcept(std::is_nothrow_move_constructible_v<T>)`

Move a successful value out once.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Access the failure error; success-state access terminates.


## Special members

### Assignment

```cpp
Result &operator=(const Result &) = delete;

Result &operator=(Result &&) = delete;
```

Copy and move assignment are unavailable.

### Destructor

`~Result() = default;`

Destroy the active value or error.

## Moved-from objects

A move transfers the active stored value or error into the destination. Do not depend on the payload of the moved-from result; destroy it when finished. Assignment is unavailable.

## Example

```cpp
vix::Result<int> result = 42;
if (result)
{
    int value = result.take();
    // result remains successful, but its payload is consumed.
}
```

This fragment creates an outcome value. It does not start an operation. See [results and errors](/docs/standard/results-errors/) for propagation patterns.

## Source code

- [Result.hpp: public template and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp#L108)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
