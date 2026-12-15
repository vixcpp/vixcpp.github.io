# vix::process::ExitStatus

**Header:** `<vix/process/ExitStatus.hpp>` · **Namespace:** `vix::process`

Observed child outcome. A nonzero exit code is an outcome, not a failed Process operation.

## Declaration

```cpp
class ExitStatus;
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

This value may be copied or moved as declared above. A valid value does not by itself guarantee that the external executable can run or that the child succeeds. Follow the linked conceptual chapter for the platform and lifetime boundary.

## Interpreting the outcome

`kind()` is `exited` for a provider-observed normal exit and `abnormal` for a provider-observed abnormal termination. `exit_code()` is present only for an exited status. `succeeded()` means `kind() == ExitKind::exited` and the code is zero. A nonzero code remains an observed child outcome; it is not a `wait()` failure. On POSIX, signal termination is abnormal and its signal number is not exposed. On Windows, forced termination currently yields an exited status with the code passed to `TerminateProcess`.

## Source code

- [ExitStatus.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/ExitStatus.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/waiting-and-outcomes/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
