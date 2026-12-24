# vix::Result<void>

[Standard reference](/docs/reference/standard/) / `vix::Result<void>` · **Header:** `<vix/Result.hpp>` · **Namespace:** `vix`

Represents a completed success without a payload or a failure with an [`Error`](/docs/reference/standard/types/error/). It is a specialization, not a `Result<T>` containing an empty `T`. See the [no-value guide](/docs/standard/results/result-void/).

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

<span id="contract"></span>

## Invariants

Exactly one success marker or Error is active. There is no value to consume and no consumed-success condition. Default construction and both assignments are deleted.

## Public interface

| Identity | Purpose |
| --- | --- |
| [`success()`](#success) | Create success without data. |
| [Error constructors](#construction) | Copy or move an Error into failure. |
| [Copy and move construction](#copy-move) | Create a separate outcome object. |
| [Boolean conversion](#operator-bool) | Observe the alternative. |
| [`error()`](#error) | Access the Error on failure only. |
| [Assignment](#assignment) | Deleted. |
| [Destructor](#destructor) | Destroy the active alternative. |

### Success

```cpp
[[nodiscard]] static Result success() noexcept;
```

Returns a successful `Result<void>` without a value. This is the only public success factory for the specialization. No configuration or external resource is involved.

<span id="member-contracts"></span>

### Construction

```cpp
Result() = delete;
Result(const Error &error);
Result(Error &&error);
```

The Error constructors are implicit. The first copies the error, the second moves it. The argument must remain valid during construction. Copying may follow Error's diagnostic allocation policy. Default construction is forbidden because it would represent neither success nor failure.

<span id="moved-from-objects"></span>

### Copy Move

```cpp
Result(const Result &) = default;
Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<std::monostate, Error>>) = default;
```

Copy construction duplicates success or Error. Move construction transfers the active state according to the contained type and has the declared conditional `noexcept`. Do not rely on moved-from Error diagnostics. Moving or destroying an object while another thread observes it requires synchronization.

### Operator Bool

```cpp
[[nodiscard]] explicit operator bool() const noexcept;
```

Returns true for success, false for Error. Use `if (result)` or `if (!result)`; no payload is examined. This call does not synchronize with movement or destruction of the same object.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

**Precondition:** failure. Lvalue overloads borrow Error; the rvalue overload permits moving it. The borrowed reference must not outlive the Result. Calling any overload on success invokes `std::terminate()`, not a recoverable Error or exception. A moved-from Error's diagnostic content must not be assumed unchanged. There is no `value()` or `take()` member.

<span id="special-members"></span>

### Assignment

```cpp
Result &operator=(const Result &) = delete;
Result &operator=(Result &&) = delete;
```

Create a new outcome instead of assigning over an existing one.

### Destructor

```cpp
~Result() = default;
```

Destroys the success marker or Error. Borrowed references to Error become invalid. Do not destroy the same object concurrently with observation.

## Errors, resources and thread safety

The failure Error is an ordinary operational outcome; wrong-state `error()` access is a terminating contract violation. Error copying may allocate under its documented policy. Stable concurrent const observation follows the stored Error's rules. Mutable error access, movement and destruction need synchronization. The current `std::variant<std::monostate, Error>` representation is not a fixed-layout or ABI guarantee.

## Example

```cpp
vix::Result<void> done = vix::Result<void>::success();
if (!done)
{
    // Handle done.error().
}
```

This is a fragment; the [guide](/docs/standard/results/result-void/) has a complete executable program.

<span id="source-code"></span>

## Source

[Stable Vix 3.0.2 specialization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Result.hpp#L442).

<span id="related-documentation"></span>

## See also

[`Result<T>`](/docs/reference/standard/types/result/) · [Error propagation](/docs/standard/results/error-propagation/) · [Contract violations](/docs/standard/results/contract-violations/)
