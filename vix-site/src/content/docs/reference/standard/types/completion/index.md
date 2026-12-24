# vix::Completion<T>

**Header:** `<vix/Completion.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
template <typename T>
class Completion
{
public:
    Completion() = delete;

    Completion(const T &value);
    Completion(T &&value);
    Completion(const Error &error);
    Completion(Error &&error);
    Completion(const Result<T> &result);
    Completion(Result<T> &&result);

    [[nodiscard]] static Completion cancelled() noexcept;

    Completion(const Completion &) = default;
    Completion(Completion &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<T, Error, detail::cancelled_completion_tag>>) = default;

    Completion &operator=(const Completion &) = delete;
    Completion &operator=(Completion &&) = delete;
    ~Completion() = default;

    [[nodiscard]] CompletionStatus status() const noexcept;

    [[nodiscard]] T &value() &;
    [[nodiscard]] const T &value() const &;
    [[nodiscard]] T &&value() &&;
    [[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

A terminal success, failure, or cancellation outcome.

`T` follows the same payload restrictions as `Result<T>`. The public declaration rejects void, reference, cv-qualified, array and `Error` payloads. `detail::cancelled_completion_tag` appears in the move constructor's exception specification but is not a public extension point. Completion is not a future. Wrong-state access and repeated `take()` terminate. After take, status remains `Success`; payload is consumed. Assignment is deleted.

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
| [`construction`](#construction) | Construct success from `T`, failure from `Error`, or either from `Result<T>`; conversion cannot produce cancellation. |
| [`cancelled`](#cancelled) | `static Completion<T> cancelled() noexcept`: Construct cancelled state without value or error. |
| [`copy_move`](#copy-move) | Copy when payload permits, or move; assignment is deleted. |
| [`status`](#status) | `CompletionStatus status() const noexcept`: Inspect terminal state. |
| [`value`](#value) | The three reference-qualified overloads access the success payload only; rvalue access consumes it. |
| [`take`](#take) | `T take()`: Move success payload out once. |
| [`error`](#error) | The three reference-qualified overloads access the failure error only. |

## Member contracts

### Construction

```cpp
Completion(const T &value);
Completion(T &&value);
Completion(const Error &error);
Completion(Error &&error);
Completion(const Result<T> &result);
Completion(Result<T> &&result);
```

`const T&` copies a value into Success; `T&&` moves it. `const Error&` copies an operational error into Failure; `Error&&` moves it. The caller retains the original object after a copy; do not rely on the contents of a moved-from source. Constructing an Error can itself allocate and does not mean the operation has already been executed.

`const Result<T>&` copies its successful value or Error. `Result<T>&&` obtains success through the source Result transfer method or moves the Error through its rvalue accessor. A successful Result must be unconsumed; otherwise construction violates the Result contract and terminates. Neither overload produces Cancelled. Copy and move availability, and possible exceptions, follow the active `T` or Error construction. There is no automatic conversion back to Result because Cancelled has no Result counterpart.

### Cancelled

`static Completion<T> cancelled() noexcept`

Construct a terminal Cancelled outcome with neither `T` nor Error. This `[[nodiscard]]` factory is `noexcept`. It does not request, coordinate, or explain cancellation of existing work.

### Copy Move

```cpp
Completion(const Completion &) = default;

Completion(Completion &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<T, Error, detail::cancelled_completion_tag>>) = default;
```

Copy construction copies the active alternative and the `value_taken_` state; for a move-only `T`, the copy constructor is not usable. Move construction moves the active alternative and copies the consumption state into the destination. Its `noexcept` condition follows the variant's nothrow move constructibility. Moving the whole Completion does not call `take()` or change its status to Cancelled. The moved-from alternative remains subject to the rules of `T` or Error; do not rely on its payload. Neither constructor creates an asynchronous operation.

### Status

`CompletionStatus status() const noexcept`

Return the active terminal alternative without consuming it. Repeated calls are valid, including after `take()`, when Success remains Success. This `[[nodiscard]]` member is `noexcept` and does not provide synchronization or an availability query for a consumed value.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

`value() &` borrows a mutable `T&`; `value() const &` borrows `const T&`. Neither consumes. Their references are valid only while the containing Completion and active payload remain alive and are not modified incompatibly. `value() &&` marks the payload consumed **before** returning `T&&`; the returned reference still refers to internal storage. It does not itself move-construct a new value. All three require Success and an unconsumed payload. Wrong-state or consumed access terminates through the internal contract-violation path. There is no public query for the consumption flag.

### Take

`T take() noexcept(std::is_nothrow_move_constructible_v<T>)`

Require Success and an unconsumed payload. Set the consumption flag, then move-construct a `T` for the caller. The status remains Success, but further `value()` or `take()` calls terminate. `take()` is conditionally `noexcept` when `T` is nothrow move constructible. If `T` throws during the move, the exception can propagate **after** consumption was recorded; the transfer cannot be retried through Completion. The moved-from `T` stays in the active variant until destruction.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

`error() &` borrows mutable `Error&`; `error() const &` borrows `const Error&`; `error() &&` returns `Error&&` into the active variant. All require Failure; Success and Cancelled accesses terminate. Unlike successful value access, rvalue Error access has no consumption flag. Moving an Error out may alter its payload according to Error's move contract; the Completion still reports Failure. Borrowed references and views into the Error cannot outlive their owner or a mutation that invalidates them.


## Special members

### Assignment

```cpp
Completion &operator=(const Completion &) = delete;

Completion &operator=(Completion &&) = delete;
```

Copy and move assignment are deleted.

### Destructor

`~Completion() = default;`

Destroy the active terminal state.

## Moved-from objects

A move transfers the active stored value or error into the destination. Do not depend on the payload of the moved-from completion; destroy it when finished. Assignment is unavailable.

## Example

```cpp
vix::Completion<int> completion = 42;
if (completion.status() == vix::CompletionStatus::Success)
{
    int value = completion.take();
    // completion still reports Success, but its payload is consumed.
}
```

This fragment has no asynchronous execution. The operation provider decides which terminal outcome to construct when completion and cancellation race.

## Source code

- [Completion.hpp: public template and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Completion.hpp#L147)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion/)
