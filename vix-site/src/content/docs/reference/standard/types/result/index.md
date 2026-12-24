# vix::Result<T>

[Standard reference](/docs/reference/standard/) / `vix::Result<T>` · **Header:** `<vix/Result.hpp>` · **Namespace:** `vix`

A completed operation either owns a successful `T` or owns an [`Error`](/docs/reference/standard/types/error/). The success alternative can be available or already consumed. The [learning guide](/docs/standard/results/) explains the programming model.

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

## Template parameter

`T` must be an unqualified, non-reference, non-array, non-`void` type other than `Error`. Instantiate only with a complete type that can be constructed by a selected constructor. A move-only payload is supported; copying the Result then is unavailable.

<span id="contract"></span>

## Invariants

Exactly one of `T` and `Error` is active in an observable Result. Construction failure produces no Result. A consumed success remains success. There is no public payload-availability query. Assignment is intentionally deleted; the current implementation stores a `std::variant<T, Error>` and a consumption flag, but this layout is not an ABI promise.

## Public interface

| Identity | Purpose |
| --- | --- |
| [Constructors](#construction) | Copy or move `T` or `Error` into the active alternative. |
| [Copy and move construction](#copy-move) | Construct another Result with the same alternative and consumption condition. |
| [Boolean conversion](#operator-bool) | Observe success or failure. |
| [`value()`](#value) | Borrow on lvalues; consume on rvalues. |
| [`take()`](#take) | Transfer the successful value once. |
| [`error()`](#error) | Access the failure Error. |
| [Assignment](#assignment) | Both assignments are deleted. |
| [Destructor](#destructor) | Destroy the active alternative. |

<span id="member-contracts"></span>

### Construction

```cpp
Result() = delete;
Result(const T &value);
Result(T &&value);
Result(const Error &error);
Result(Error &&error);
```

The four value/error constructors are implicit. `const T&` and `const Error&` copy; `T&&` and `Error&&` move the selected alternative. The argument must stay valid through construction. For a move-only `T`, construct from an rvalue. A constructor can inherit `T`'s exception behavior; Error copying follows Error's allocation policy. A function returning `Result<T>` may directly return `T` or `Error`. Default construction is forbidden because no outcome would exist.

<span id="moved-from-objects"></span>

### Copy Move

```cpp
Result(const Result &) = default;
Result(Result &&) noexcept(
    std::is_nothrow_move_constructible_v<std::variant<T, Error>>) = default;
```

Copy construction duplicates the active alternative and consumption flag when `T` is copy constructible. The copied value is independently owned; a copy of an already consumed Result remains consumed. Move construction carries the same flag and moves the active alternative. It is conditionally `noexcept` exactly as declared; a throwing move produces no destination Result. The moved-from payload follows its type's rules; do not rely on it being empty. Moving or destroying the source while another thread accesses it needs synchronization.

### Operator Bool

```cpp
[[nodiscard]] explicit operator bool() const noexcept;
```

Returns `true` when `T` is active, including after consumption; returns `false` when `Error` is active. It does not inspect a boolean payload or check availability. Use `if (result)`, `if (!result)` or `static_cast<bool>(result)`. This const observation requires a stable object; it does not synchronize with a concurrent move or destruction.

### Value

```cpp
[[nodiscard]] T &value() &;
[[nodiscard]] const T &value() const &;
[[nodiscard]] T &&value() &&;
```

**Precondition:** successful and unconsumed. The lvalue overloads return a borrowed reference and leave consumption unchanged. The rvalue overload returns `T&&` and marks the value consumed before returning. The reference remains tied to the contained object; do not outlive the Result or use it after invalidating that object. Calling any overload on failure or after consumption invokes `std::terminate()`; no Error or exception is returned. For routine ownership transfer, prefer [`take()`](#take).

### Take

```cpp
[[nodiscard]] T take() noexcept(std::is_nothrow_move_constructible_v<T>);
```

**Precondition:** successful and unconsumed. Marks the value consumed, then move-constructs the returned `T`. The returned object owns what `T`'s move transfers. The Result still converts to true, but its payload cannot be accessed again. If the move throws, consumption was already recorded; retrying is a contract violation. A failed or already consumed Result terminates when `take()` is called. Concurrent consumption of the same instance requires external synchronization.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

**Precondition:** failure. Lvalue overloads borrow the stored Error; the rvalue overload provides `Error&&` for a caller that moves it. Rvalue error access has no consumption flag. The reference cannot outlive the Error stored in this Result; after moving its contents, do not assume the source diagnostic is unchanged. Calling `error()` on success terminates. Compare [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not message text, for program decisions.

<span id="special-members"></span>

### Assignment

```cpp
Result &operator=(const Result &) = delete;
Result &operator=(Result &&) = delete;
```

Neither alternative can be replaced by assignment. Construct a new Result instead. The deletion also avoids a state-changing assignment that could break the two-alternative invariant when a payload operation throws.

### Destructor

```cpp
~Result() = default;
```

Destroys the active `T` or `Error`. The destructor does not restore resources already transferred by `take()`. Borrowed references to the stored alternative become invalid at destruction. Destruction must not race with access to the same object.

## Errors, exceptions and thread safety

A failure **stored in** Result is an operational outcome. Invalid alternative access or access after consumption is a contract violation that terminates in Debug and Release. Construction, copy and move may inherit exceptions from `T`; Error diagnostics follow the Standard allocation policy. Concurrent const observation is safe only while the Result is stable and the stored type supports it. Mutable access, consumption, move and destruction of the same instance need application synchronization. Result does not synchronize the payload.

## Complexity and resources

Observation and access do not traverse an external collection. Copy and move cost depend on `T` or `Error`; they may allocate through those types. Object size and alignment depend on both alternatives and the implementation. No fixed-size, allocation-free or stable-ABI guarantee is made.

## Example

```cpp
vix::Result<int> outcome = 42;
if (outcome)
{
    int number = outcome.take();
    // outcome still reports success; number owns the returned int.
}
```

This is a fragment; see the [complete executable examples](/docs/standard/results/) and [consumption guide](/docs/standard/results/moving-and-consuming/).

<span id="source-code"></span>

## Source

[Stable Vix 3.0.2 declaration and inline implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Result.hpp#L108).

<span id="related-documentation"></span>

## See also

[`Result<void>`](/docs/reference/standard/types/result-void/) · [Ownership and lifetime](/docs/standard/results/ownership/) · [Contract violations](/docs/standard/results/contract-violations/)
