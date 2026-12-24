# vix::concurrency::WorkHandle<T>

Declared in `<vix/concurrency/ExecutionResource.hpp>`. Copyable observer and controller of one accepted work item.

## Public declaration

```cpp
template <typename T>
class WorkHandle
{
public:
    WorkHandle() noexcept = default;
    WorkHandle(const WorkHandle&) noexcept = default;
    WorkHandle(WorkHandle&&) noexcept = default;
    WorkHandle& operator=(const WorkHandle&) noexcept = default;
    WorkHandle& operator=(WorkHandle&&) noexcept = default;
    ~WorkHandle() = default;

    [[nodiscard]] bool valid() const noexcept;
    [[nodiscard]] bool ready() const noexcept;
    [[nodiscard]] bool request_cancel() const noexcept;
    [[nodiscard]] Result<void> wait() const;
    [[nodiscard]] Result<std::optional<Completion<T>>> try_take_completion() const;
    [[nodiscard]] Result<Completion<T>> take_completion() const;

    template <typename F>
    [[nodiscard]] Result<ReadySubscription> on_ready(F&& callback) const;

private:
    // Shared work state and implementation access omitted from this excerpt.
};
```

## Contract

Default construction is invalid; copies share one state and one completion. Handle destruction does not cancel work. Its completion can be taken once across all copies. T may be `void` or a supported nothrow-movable payload.

Copies can concurrently observe readiness, request cancellation, wait, and compete to take the one completion. The shared state synchronizes terminal publication. Moving, assigning, or destroying the same C++ handle object must not race with a member call on that object. `ready()` or successful `wait()` establishes terminal publication, not successful work.

## Public interface

| Member | Declaration |
| --- | --- |
| [`construction`](#construction) | Empty default state; copyable shared observation handle. |
| [`valid`](#valid) | `bool valid() const noexcept;` |
| [`ready`](#ready) | `bool ready() const noexcept;` |
| [`request_cancel`](#request-cancel) | `bool request_cancel() const noexcept;` |
| [`wait`](#wait) | `Result<void> wait() const;` |
| [`try_take_completion`](#try-take-completion) | `Result<std::optional<Completion<T>>> try_take_completion() const;` |
| [`take_completion`](#take-completion) | `Result<Completion<T>> take_completion() const;` |
| [`on_ready`](#on-ready) | `template <typename F> Result<ReadySubscription> on_ready(F&& callback) const;` |
| [`destruction`](#destruction) | `~WorkHandle() = default;` |

## Member contracts

### Construction

The public declaration above lists each special member separately.

Default construction is invalid. Copies share state, moves transfer a handle, and destruction only releases this observation handle.

### Valid

`bool valid() const noexcept;`

True when this handle refers to an accepted work item.

### Ready

`bool ready() const noexcept;`

Nonblocking terminal publication check; false for invalid or unfinished handles. Does not consume completion.

### Request Cancel

`bool request_cancel() const noexcept;`

True only if this call newly recorded cancellation. Pending work may be cancelled without invocation. Running work is cooperative. Synchronous Standard cancellation callbacks can make this call block.

### Wait

`Result<void> wait() const;`

Blocks until terminal publication without consuming the outcome. Invalid handle returns [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/); unsafe wait from a worker of the same resource or cancellation callback returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) when unfinished. A successful wait does not imply successful work.

### Try Take Completion

`Result<std::optional<Completion<T>>> try_take_completion() const;`

Nonblocking. Empty optional if unfinished, terminal completion if available, or [`invalid_work_handle`](/docs/reference/concurrency/errors/invalid_work_handle/)/[`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/) error. One-shot across copies.

### Take Completion

`Result<Completion<T>> take_completion() const;`

Waits for terminal publication and takes the completion once. Its returned `Result` reports handle errors; the contained `Completion<T>` reports the work outcome.

### On Ready

`template <typename F> Result<ReadySubscription> on_ready(F&& callback) const;`

Atomically observes readiness or claims the single callback slot. A ready item does not invoke the callback. Otherwise the no-argument callback returning `void` or `Result<void>` executes once on a resource worker after publication. Callback failure is separate from work completion; capacity and registration failures return errors.

### Destruction

`~WorkHandle() = default;`

Releases this handle copy without cancelling the accepted work.

## Example

An accepted work item has one completion even when its handle is copied:

```cpp
auto other = handle;
auto observed = handle.wait();

if (observed)
{
    auto taken = other.take_completion();

    if (taken && taken.value().status() == vix::CompletionStatus::Success)
    {
        const auto value = taken.value().value();
        // Only one handle copy can take this completion.
    }
}
```

`wait()` publishes no claim about success of the callable. See [results and notifications](/docs/domains/concurrency/results-and-notifications/) for outcome and callback handling.

## Source code

- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Concurrency API reference](/docs/reference/concurrency/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
