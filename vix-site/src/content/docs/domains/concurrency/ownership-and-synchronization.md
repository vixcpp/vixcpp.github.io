## Ownership and synchronization {#ownership-and-synchronization}

An [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) uniquely owns its workers and deadline observer. It cannot be copied; move construction transfers ownership. A [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) is copyable and shares accepted work state. Destroying a handle does not cancel work. The resource must remain externally owned until shutdown has completed.

### Captures and result lifetime {#ownership-and-synchronization--captures-and-result-lifetime}

An accepted callable is owned by the work item. An rvalue is moved after admission; an lvalue is copied during preparation. A reference, pointer or view captured by the callable still borrows its referent. Keep the referent alive until the work is terminal, even if every handle has been discarded. Capturing a local by reference and returning from its scope while work is pending or running is unsafe. Capture by value or use appropriate shared ownership when work may outlive the scope.

The callable and its captures are destroyed before terminal publication. `wait()` or a ready observation provides a boundary for those captures. The stored completion owns its value or error until a handle consumes it. Copies of the handle do not create copies of that result; a second attempt returns [`completion_already_taken`](/docs/reference/concurrency/errors/completion_already_taken/). A borrowed value returned inside `T` still has its own lifetime requirements.

Notification registration owns a separate callback. [`deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) does not wait for an already running callback. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset), [`wait()`](/docs/reference/concurrency/types/notificationregistration/#wait), or quiescent external destruction is the boundary for callback captures and their destructor. Work readiness alone is insufficient.

### Visibility and shared state {#ownership-and-synchronization--visibility-and-shared-state}

Work completion is published under synchronization. Writes sequenced before terminal publication are visible after a synchronized `wait()`, ready observation or completion take. A notification callback begins after terminal publication, but its own writes require `NotificationRegistration::wait()` or another suitable synchronization point before an external reader relies on them. These publication edges do not make arbitrary concurrent accesses safe. Shared mutable objects accessed while work is running still need atomics, mutexes or another valid C++ happens-before relation.

Separate resource instances may be used independently. The resource supports concurrent submissions and external cancellation while live. Handle copies can observe shared state concurrently; the terminal completion is still single-consumer. Move or destruction of the *same C++ object* must not race with a member call, even if the underlying shared state is synchronized. `NotificationRegistration` allows concurrent state-method calls on one live instance through its internal lock, but move or destruction of that instance requires exclusive access. Shutdown may be called concurrently by external threads; do not call it from a resource-owned worker or callback.

### Per-object access rules {#ownership-and-synchronization--per-object-access-rules}

These rules assume that the C++ object itself is still alive. Shared internal state does not make a simultaneous move or destruction of that object safe.

| Object | Concurrent operations on a live object | Exclusive boundary |
| --- | --- | --- |
| `ExecutionResource` | Independent threads may submit concurrently. External threads may converge on shutdown. | Move and destruction must not race with member calls; shutdown from its own worker or callback is rejected. |
| `WorkHandle<T>` | Copies may call readiness, waiting and cancellation methods concurrently. Only one copy can consume the completion. | Moving or destroying the same handle object must not race with a call through it. |
| `NotificationRegistration` | Its state methods synchronize on a live instance. An external `wait()` can observe callback completion. | Move and destruction require exclusive access to that instance; callback self-reset cannot wait. |
| `ReadySubscription` | `already_ready()` reads the recorded decision. | Transfer its registration once; do not concurrently mutate or destroy the same subscription. |
| `WorkContext` | A callable may copy its token to share cancellation observation. | The `WorkContext&` itself ends with that invocation and cannot be retained. |
| `WorkOptions` | The submitted value is copied into the admission path. | Do not mutate the same options object concurrently with submission. |

No operation protects application-owned data captured by a callable. A non-atomic counter written by two workers, for example, has a data race unless application synchronization orders the accesses. After a successful terminal wait, data written by that work before publication can be read under the publication synchronization, provided no other writer still races.

### Ordinary C++ interoperability {#ownership-and-synchronization--ordinary-c-interoperability}

Use `std::atomic`, `std::mutex`, `std::latch`, `std::shared_ptr` and RAII with their normal C++ rules. Vix does not replace these facilities or create an implicit critical section around a callable. `std::future` and `std::promise` are separate mechanisms; this Domain's handle and completion do not implement their interfaces. A Standard [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) can be passed to other operations that accept it, but cancellation remains cooperative for each operation.

For example, a callable can safely capture a `std::shared_ptr` by value when the object must survive its submitting scope. If several workers also mutate the pointed-to object, the shared pointer only manages lifetime; protect that object's state separately with a mutex or atomics. A reference capture is appropriate when an external owner waits for terminal completion before the referent leaves scope.

With an existing `ExecutionResource resource`, the following fragment keeps the counter alive in the accepted callable and serializes access to its value:

```cpp
struct Counter
{
    std::mutex mutex;
    int value{};
};

auto counter = std::make_shared<Counter>();
auto submitted = resource.submit([counter]
{
    std::lock_guard lock(counter->mutex);
    ++counter->value;
});
```

Check `submitted` before taking its handle. Wait for terminal completion before treating this operation as finished. Another reader must take the same mutex when reading `value` while any worker might still write it.

### A synchronized shared counter {#ownership-and-synchronization--a-synchronized-shared-counter}

Two workers may execute these functions at the same time. A mutex protects the shared integer during both updates. The main thread consumes both terminal outcomes before reading it, then shuts down the resource. The terminal observations publish each worker's preceding writes, while the mutex prevents a data race during execution. A successful wait alone would not make two simultaneous writes to an unprotected integer safe. The program was compiled and run with Vix 3.0.2 on Linux x86-64.

**main.cpp**

```cpp
#include <mutex>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::mutex mutex;
    int total = 0;
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        std::lock_guard lock(mutex);
        total += 3;
    });
    auto second = resource.submit([&]
    {
        std::lock_guard lock(mutex);
        total += 7;
    });
    if (!first || !second)
    {
        return 2;
    }
    auto first_result = first.value().take_completion();
    auto second_result = second.value().take_completion();
    auto stopped = resource.shutdown();
    if (!first_result || !second_result || !stopped ||
        first_result.value().status() != vix::CompletionStatus::Success ||
        second_result.value().status() != vix::CompletionStatus::Success)
    {
        return 3;
    }
    std::lock_guard lock(mutex);
    return vix::print("total:", total) ? 0 : 4;
}
```

```console
$ vix main.cpp
total: 10
```

The order of the additions is unspecified, but their sum is ten. The local mutex and integer remain alive until both callables and shutdown have finished. The `std::lock_guard` is ordinary C++ synchronization; Concurrency does not place a lock around arbitrary captures.

<a id="ownership-and-synchronization--source-code"></a><a id="ownership-and-synchronization--related-documentation"></a>
