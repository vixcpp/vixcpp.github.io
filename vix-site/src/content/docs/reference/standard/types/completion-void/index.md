# vix::Completion<void>

**Header:** `<vix/Completion.hpp>` · **Namespace:** `vix`

## Declaration

```cpp
template <>
class Completion<void>
{
public:
    Completion() = delete;

    [[nodiscard]] static Completion success() noexcept;
    [[nodiscard]] static Completion cancelled() noexcept;

    Completion(const Error &error);
    Completion(Error &&error);
    Completion(const Result<void> &result);
    Completion(Result<void> &&result);

    Completion(const Completion &) = default;
    Completion(Completion &&) noexcept(
        std::is_nothrow_move_constructible_v<
            std::variant<success_tag, Error, detail::cancelled_completion_tag>>) = default;

    Completion &operator=(const Completion &) = delete;
    Completion &operator=(Completion &&) = delete;
    ~Completion() = default;

    [[nodiscard]] CompletionStatus status() const noexcept;

    [[nodiscard]] Error &error() &;
    [[nodiscard]] const Error &error() const &;
    [[nodiscard]] Error &&error() &&;
};
```

Terminal outcome without a success payload.

Success has no value to access. Failure owns an `Error`; cancellation owns neither. There is no default constructor or assignment. `success_tag` and `detail::cancelled_completion_tag` occur in the public move constructor's exception specification, but they are implementation types, not extension points.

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
| [`success`](#success) | `static Completion<void> success() noexcept`: Construct success. |
| [`cancelled`](#cancelled) | `static Completion<void> cancelled() noexcept`: Construct cancellation. |
| [`construction`](#construction) | Construct failure from `Error`, or success/failure from `Result<void>`; no conversion introduces cancellation. |
| [`copy_move`](#copy-move) | Copy or move the terminal outcome; assignment is deleted. |
| [`status`](#status) | `CompletionStatus status() const noexcept`: Inspect the terminal state. |
| [`error`](#error) | The three reference-qualified overloads access only the failure error; otherwise they terminate. |

## Member contracts

### Success

`static Completion<void> success() noexcept`

Construct success.

### Cancelled

`static Completion<void> cancelled() noexcept`

Construct cancellation.

### Construction

```cpp
Completion(const Error &error);
Completion(Error &&error);
Completion(const Result<void> &result);
Completion(Result<void> &&result);
```

Construct failure or convert a result.

### Copy Move

```cpp
Completion(const Completion &) = default;

Completion(Completion &&) noexcept(
    std::is_nothrow_move_constructible_v<
        std::variant<success_tag, Error, detail::cancelled_completion_tag>>) = default;
```

Copying duplicates the active state and its error, if any. Moving follows the active alternative's move behavior.

### Status

`CompletionStatus status() const noexcept`

Inspect the terminal state.

### Error

```cpp
[[nodiscard]] Error &error() &;
[[nodiscard]] const Error &error() const &;
[[nodiscard]] Error &&error() &&;
```

Access only in failure state; otherwise terminates.


## Special members

### Assignment

```cpp
Completion &operator=(const Completion &) = delete;

Completion &operator=(Completion &&) = delete;
```

Copy and move assignment are deleted.

### Destructor

`~Completion() = default;`

Destroy the terminal state.

## Moved-from objects

A move transfers the stored terminal outcome according to the active alternative. Do not depend on the error payload of a moved-from completion; destroy it when finished. Assignment is unavailable.

## Ownership and concurrency

The completion owns a failure error when present. An `error()` reference remains valid only while the completion's failure state and object remain alive. Concurrent const reads of a stable object do not mutate it; moving or destroying that same object during another access requires external synchronization. The type does not represent pending work.

## Example

```cpp
auto completion = vix::Completion<void>::cancelled();
if (completion.status() == vix::CompletionStatus::Cancelled)
{
    // There is no success payload or Error to access.
}
```

This fragment constructs a terminal value; it does not request cancellation of an operation.

## Source code

- [Completion.hpp: public void specialization and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp#L544)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
