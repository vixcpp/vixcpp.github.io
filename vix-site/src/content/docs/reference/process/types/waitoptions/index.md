# vix::process::WaitOptions

**Header:** `<vix/process/Process.hpp>` · **Namespace:** `vix::process`

Value holding a cancellation token and optional deadline for Process::wait. Both defaults mean an unrestricted wait.

## Declaration

Public interface excerpt; the two stored option values are private.

```cpp
class WaitOptions
{
public:
    WaitOptions(
        vix::CancellationToken cancellation = {},
        std::optional<vix::Deadline> deadline = std::nullopt) noexcept;
};
```

## Public operations

| Declaration | Contract |
| --- | --- |
| [`WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`](#waitoptions-vix-cancellationtoken-cancellation-std-optional-vix-deadline-deadline-std-nullopt-noexcept) | Controls one wait. Cancellation and expiration stop observation only; they do not terminate the child. |


### `WaitOptions(vix::CancellationToken cancellation = {}, std::optional<vix::Deadline> deadline = std::nullopt) noexcept`

Controls one wait. Cancellation and expiration stop observation only; they do not terminate the child.

## Ownership, failure and concurrency

`WaitOptions` is a copyable value containing a cancellation token and optional deadline. Copying the value preserves the token's association with its cancellation state and copies the deadline. A cancelled or expired wait does not terminate the child or release a transferred pipe. Observe or terminate the child separately. The options value need only remain valid while the synchronous `wait(options)` call copies it; concurrent mutation of the same C++ value requires coordination.

## Scope of the restriction

A `WaitOptions` value holds a cancellation token and optional [`vix::Deadline`](/docs/reference/standard/types/deadline/). `Process::wait(options)` uses them only to stop the caller's wait. Neither option sends a signal, closes a stream, or changes child execution. Cancellation produces `CompletionStatus::Cancelled`; expiration produces a failed completion carrying [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/). Both outcomes leave the `Process` usable for another wait or an explicit termination request. The caller must preserve the handle and decide its cleanup policy. Deadline accuracy depends on provider polling and operating-system scheduling; no exact wake-up time is promised.

## Example

```cpp
vix::process::WaitOptions options{
    {},
    vix::Deadline::after(vix::Duration::milliseconds(1000))
};
```

Pass `options` to `Process::wait()` to bound this wait. If the deadline expires, the child may still be running; see [cancellation and deadlines](/docs/domains/process/cancellation-and-deadlines/).

## Source code

- [Process.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp#L96)
- [POSIX provider: Linux, macOS and Android](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [Windows provider: process handles and stream setup](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

## Related documentation

- [Process model](/docs/domains/process/)
- [Conceptual contract](/docs/domains/process/cancellation-and-deadlines/)
- [Process API reference](/docs/reference/process/)
- [Results and errors](/docs/standard/results-errors/)
