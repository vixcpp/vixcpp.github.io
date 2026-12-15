# vix::process::ExitStatus

**Header:** `<vix/process/ExitStatus.hpp>` · **Namespace:** `vix::process`

Observed child outcome. A nonzero exit code is an outcome, not a failed Process operation.

## Declaration

Public interface excerpt; inline method bodies and private status storage are omitted.

```cpp
class ExitStatus
{
public:
    ExitStatus() = delete;
    ExitStatus(const ExitStatus &) noexcept = default;
    ExitStatus(ExitStatus &&) noexcept = default;
    ExitStatus &operator=(const ExitStatus &) noexcept = default;
    ExitStatus &operator=(ExitStatus &&) noexcept = default;

    [[nodiscard]] ExitKind kind() const noexcept;
    [[nodiscard]] std::optional<std::uint32_t> exit_code() const noexcept;
    [[nodiscard]] bool succeeded() const noexcept;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`ExitStatus() = delete`](#exitstatus-delete) | Produced by the provider after observation. |
| [`ExitStatus(const ExitStatus &) noexcept = default`](#exitstatus-const-exitstatus-noexcept-default) | Copies status. |
| [`ExitStatus(ExitStatus &&) noexcept = default`](#exitstatus-exitstatus-noexcept-default) | Moves status. |
| [`ExitStatus &operator=(const ExitStatus &) noexcept = default`](#exitstatus-operator-const-exitstatus-noexcept-default) | Copies status. |
| [`ExitStatus &operator=(ExitStatus &&) noexcept = default`](#exitstatus-operator-exitstatus-noexcept-default) | Moves status. |
| [`ExitKind kind() const noexcept`](#exitkind-kind-const-noexcept) | Returns exited or abnormal. |
| [`std::optional<std::uint32_t> exit_code() const noexcept`](#std-optional-std-uint32-t-exit-code-const-noexcept) | Returns code only when the provider reports an exited status. |
| [`bool succeeded() const noexcept`](#bool-succeeded-const-noexcept) | True only for exited with code zero. |


### `ExitStatus() = delete`

Produced by the provider after observation.


### `ExitStatus(const ExitStatus &) noexcept = default`

Copies status.


### `ExitStatus(ExitStatus &&) noexcept = default`

Moves status.

<span id="assignment"></span>

### `ExitStatus &operator=(const ExitStatus &) noexcept = default`

Copies status.


### `ExitStatus &operator=(ExitStatus &&) noexcept = default`

Moves status.

<span id="kind"></span>

### `ExitKind kind() const noexcept`

Returns exited or abnormal.

<span id="exit-code"></span>

### `std::optional<std::uint32_t> exit_code() const noexcept`

Returns code only when the provider reports an exited status.

<span id="succeeded"></span>

### `bool succeeded() const noexcept`

True only for exited with code zero.

## Ownership, failure and concurrency

`ExitStatus` is an owned value copied out of the process observation record. It retains the observed outcome after the `Process` handle is destroyed; it does not own or control the child. Distinct status values can be read independently. Concurrent reads of one stable value do not modify it; assignment or destruction of that same C++ object during another access requires coordination.

## Interpreting the outcome

`kind()` is [`exited`](/docs/reference/process/enums/exitkind/) for a provider-observed normal exit and `abnormal` for a provider-observed abnormal termination. `exit_code()` is present only for an exited status. `succeeded()` means `kind() == ExitKind::exited` and the code is zero. A nonzero code remains an observed child outcome; it is not a `wait()` failure. On POSIX, signal termination is abnormal and its signal number is not exposed. On Windows, forced termination currently yields an exited status with the code passed to `TerminateProcess`.

## Example

Given an `ExitStatus status` returned by a successful wait:

```cpp
if (auto code = status.exit_code())
{
    // The child exited with *code; zero indicates success by convention.
}
else
{
    // The provider observed abnormal termination.
}
```

Check `succeeded()` if the application treats exit code zero as success. A missing code is not a failure of `wait()`; see [waiting and outcomes](/docs/domains/process/waiting-and-outcomes/).

## Source code

- [ExitStatus.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ExitStatus.hpp#L254)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/waiting-and-outcomes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
