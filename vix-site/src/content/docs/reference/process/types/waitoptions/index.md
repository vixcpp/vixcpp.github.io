# vix::process::WaitOptions

**Header:** `<vix/process/Process.hpp>` · **Namespace:** `vix::process`

Value holding a cancellation token and optional deadline for Process::wait. Both defaults mean an unrestricted wait.

## Declaration

```cpp
class WaitOptions;
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`](#waitoptions-vix-cancellationtoken-cancellation-std-optional-vix-deadline-deadline-std-nullopt-noexcept) | Controls one wait. Cancellation and expiration stop observation only; they do not terminate the child. |


### `WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`

Controls one wait. Cancellation and expiration stop observation only; they do not terminate the child.

## Ownership, failure and concurrency

The cancellation token and deadline restrict only the blocking wait. A cancelled or expired wait does not terminate the child or release a transferred pipe. Observe or terminate the child separately.

## Scope of the restriction

A `WaitOptions` value holds an optional cancellation token and optional Standard deadline. `Process::wait(options)` uses them only to stop the caller's wait. Neither option sends a signal, closes a stream, or changes child execution. A cancelled completion and a deadline failure leave the `Process` usable for another wait or an explicit termination request. The caller must preserve the handle and decide its cleanup policy. Deadline accuracy depends on provider polling and operating-system scheduling; no exact wake-up time is promised.

## Source code

- [Process.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/include/vix/process/Process.hpp)
- [POSIX provider — Linux, macOS and Android](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessPosix.cpp)
- [Windows provider — process handles and stream setup](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWindows.cpp)
- [WASI provider — unsupported launch boundary](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/process/src/ProcessWasiUnsupported.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/cancellation-and-deadlines/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
