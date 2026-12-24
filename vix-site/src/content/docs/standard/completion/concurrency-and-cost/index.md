## Completion concurrency and cost {#concurrency-and-cost}

Different Completion objects can be used independently by different threads. A single Completion is not an atomic container. Concurrent reads of a stable const object may be appropriate when `T` and Error are themselves safe to read concurrently, but mutation, `take()`, moving, assignment of the contained object, or destruction requires synchronization against other accesses. `status()` does not create a C++ happens-before relationship.

### Publish a terminal value {#concurrency-and-cost--publish-a-terminal-value}

This program uses the C++ standard library to deliver a Completion from a worker to its consumer. The `std::future`/`std::promise` pair supplies the synchronization and waiting; Completion supplies only the outcome.

**main.cpp**

```cpp
#include <future>
#include <thread>
#include <utility>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    std::promise<vix::Completion<int>> promise;
    auto future = promise.get_future();

    std::thread worker([promise = std::move(promise)]() mutable
    {
        promise.set_value(vix::Completion<int>{42});
    });

    auto completion = future.get();
    worker.join();

    if (completion.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }

    return vix::print(completion.take()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
42
```

The promise transfers ownership and the future's readiness establishes a synchronized handoff. Sharing a Completion by reference without a suitable lock or other ordering would not. Two simultaneous `take()` calls on the same object are invalid; do not use a race as a way to select a winner.

### Representation and resource usage {#concurrency-and-cost--representation-and-resource-usage}

The current header stores one of `T`, `Error`, or a cancellation marker in `std::variant`, plus a consumption flag for `Completion<T>`. `Completion<void>` uses success, Error, and cancellation alternatives and has no value-consumption flag. The active alternative is inside the Completion object; a `T` such as `std::string` or `std::vector` can own further dynamic storage. Error construction and copying may allocate for messages, contexts, or causes. The size and alignment of a Completion depend on `T`, the compiler, ABI, and standard library.

Constructing from an lvalue copies the active value or error; constructing from an rvalue moves it. `status()` inspects the active alternative without allocating. None of this establishes zero overhead, universal no-allocation behavior, a fixed binary size, or an ABI guarantee. See the [engineering qualification record](/docs/standard/completion/#guarantees-and-limitations) for the scope of measured results; API design should account for the full cost of `T` and the operation, not only the wrapper.
