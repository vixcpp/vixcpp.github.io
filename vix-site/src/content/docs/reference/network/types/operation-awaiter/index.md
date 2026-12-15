# vix::network::Operation<T>::Awaiter

**Header:** `<vix/network/Operation.hpp>` · **Namespace:** `vix::network`

Public nested Operation<T>::Awaiter type used by the coroutine protocol. Application code normally uses co_await instead of constructing it.

## Public declaration and members

```cpp
template <class T>
class Operation
{
public:
    struct Awaiter
    {
        std::shared_ptr<detail::OperationState<T>> state;
        std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter;

        bool await_ready() const noexcept;
        bool await_suspend(std::coroutine_handle<> h);
        vix::Completion<T> await_resume();
        ~Awaiter();
    };

    // Other Operation<T> members omitted from this nested-type excerpt.
};
```

`T` is the successful result type of the operation; `void` is supported. The nested awaiter’s `detail`-typed fields are public for the coroutine machinery, not stable transport extension points.

| Member | Observable contract |
| --- | --- |
| [`std::shared_ptr<detail::OperationState<T>> state`](#state) | Owns shared operation state while awaiting; detail type is not a public extension point. |
| [`std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter`](#starter) | Starts the operation during await_suspend; implementation-facing callable. |
| [`bool await_ready() const noexcept`](#await-ready) | Returns false so await_suspend performs registration; immediate completion can still avoid lasting suspension. |
| [`bool await_suspend(std::coroutine_handle<> h)`](#await-suspend) | Registers a continuation, invokes starter and commits the suspension decision; true means suspended. |
| [`vix::Completion<T> await_resume()`](#await-resume) | Takes the terminal completion once when resumed. |
| [`~Awaiter()`](#destructor) | Abandons retained state. Destroying a started, incomplete operation is a contract violation and currently terminates. |

### State

```cpp
std::shared_ptr<detail::OperationState<T>> state;
```

Owns shared operation state while awaiting; detail type is not a public extension point.

### Starter

```cpp
std::function<void(std::shared_ptr<detail::OperationState<T>>)> starter;
```

Starts the operation during await_suspend; implementation-facing callable.

### Await ready

```cpp
bool await_ready() const noexcept;
```

Returns false so await_suspend performs registration; immediate completion can still avoid lasting suspension.

### Await suspend

```cpp
bool await_suspend(std::coroutine_handle<> h);
```

Registers a continuation, invokes starter and commits the suspension decision; true means suspended.

### Await resume

```cpp
vix::Completion<T> await_resume();
```

Takes the terminal completion once when resumed.

### Destructor

```cpp
~Awaiter();
```

Abandons retained state. Destroying a started, incomplete operation is a contract violation and currently terminates.

## Suspension contract

`await_suspend()` can start the operation and complete it before suspension commits. The state machine arbitrates a single terminal completion. Destroying an incomplete started awaiter violates the contract and terminates in the current implementation; after terminal completion, an unneeded queued continuation can be retired. Preserve the coroutine frame and borrowed buffers until completion is observed.


## Example

Inside a coroutine that keeps `buffer` alive until the await completes:

```cpp
auto completion = co_await connection.receive(buffer);

if (completion.status() == vix::CompletionStatus::Success)
{
    const auto bytes_read = completion.value();
    // Process only bytes_read bytes from buffer.
}
```

The `co_await` expression constructs the nested awaiter. [Providers and progress](/docs/domains/network/providers-and-progress/) explains when it starts the operation and how progress is driven.

## Source code

- [Operation.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Operation.hpp#L497)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/ownership-and-concurrency/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
