# vix::process::ProcessId

**Header:** `<vix/process/ExitStatus.hpp>` · **Namespace:** `vix::process`

Opaque diagnostic process identity. A native PID may be reused and does not confer ownership.

## Declaration

```cpp
class ProcessId;
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`ProcessId() = delete`](#processid-delete) | Obtain from Process::id(). |
| [`ProcessId(const ProcessId &) noexcept = default`](#processid-const-processid-noexcept-default) | Copies identity. |
| [`ProcessId(ProcessId &&) noexcept = default`](#processid-processid-noexcept-default) | Moves identity. |
| [`ProcessId &operator=(const ProcessId &) noexcept = default`](#processid-operator-const-processid-noexcept-default) | Copies identity. |
| [`ProcessId &operator=(ProcessId &&) noexcept = default`](#processid-operator-processid-noexcept-default) | Moves identity. |
| [`std::string display() const`](#std-string-display-const) | Returns diagnostic text; representation is not a stable serialization format. |
| [`operator==(ProcessId, ProcessId) noexcept`](#operator-processid-processid-noexcept) | Compares generation and native identifier; does not test liveness. |


### `ProcessId() = delete`

Obtain from Process::id().


### `ProcessId(const ProcessId &) noexcept = default`

Copies identity.


### `ProcessId(ProcessId &&) noexcept = default`

Moves identity.

<span id="assignment"></span>

### `ProcessId &operator=(const ProcessId &) noexcept = default`

Copies identity.


### `ProcessId &operator=(ProcessId &&) noexcept = default`

Moves identity.

<span id="display"></span>

### `std::string display() const`

Returns diagnostic text; representation is not a stable serialization format.


### `operator==(ProcessId, ProcessId) noexcept`

Compares generation and native identifier; does not test liveness.

## Ownership, failure and concurrency

This value may be copied or moved as declared above. A valid value does not by itself guarantee that the external executable can run or that the child succeeds. Follow the linked conceptual chapter for the platform and lifetime boundary.

## Identity and lifetime

`Process::id()` returns a `ProcessId` that combines a Vix generation with the native process identifier. Equality compares both components. `display()` is diagnostic text, not a stable serialized process key or portable native PID parser. A process can exit while its identifier value remains available in the parent; identifiers can also be reused by the operating system. An identifier alone gives neither a process handle nor authority to wait for or terminate an arbitrary OS process.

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
