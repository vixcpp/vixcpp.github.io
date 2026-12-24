## Result: Thread safety {#thread-safety}

`Result` is an outcome container, not a synchronization primitive. A Result local to one thread needs no extra lock solely because it is a Result. Transferring a Result to another thread transfers its contained value according to ordinary C++ move or copy rules; the transfer itself must be synchronized by the surrounding mechanism.

### Synchronized observation {#thread-safety--synchronized-observation}

The two threads read the same stable result while holding a mutex. The main thread joins both before printing, so the output order is deterministic. The lock also makes room for later mutable operations under the same policy.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/Result.hpp>

#include <array>
#include <mutex>
#include <thread>

int main()
{
    vix::Result<int> shared = 21;
    std::mutex mutex;
    std::array<int, 2> observations{};
    std::thread first([&]
    {
        std::lock_guard lock(mutex);
        observations[0] = shared.value();
    });
    std::thread second([&]
    {
        std::lock_guard lock(mutex);
        observations[1] = shared.value();
    });
    first.join();
    second.join();
    return vix::print(observations[0], observations[1]) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
21 21
```

The [direct source execution command](/docs/toolchain/commands/run/) runs this complete program.

| Situation | Requirement |
| --- | --- |
| Concurrent const reads of a stable Result | The stored `T` or `Error` must also support safe const observation; no thread may move or destroy the Result meanwhile. |
| Concurrent mutable access through `value()` | Synchronize the payload according to `T`'s rules. |
| `take()` or rvalue `value()` on one shared Result | Exactly one thread may consume; synchronize with all other access. |
| Move or destroy while another thread holds a `value()` or `error()` reference | Ensure the borrower is finished first. |
| `Result<std::shared_ptr<T>>` copied across threads | Shared ownership does not make mutable `T` thread-safe. |

For example, place the Result behind a `std::mutex` if several threads must coordinate access to the same instance. Hold the lock while inspecting the state and extracting or copying the value. If the value itself is mutable and shared after extraction, apply the appropriate lock or atomics to that value as well.

A synchronization operation can publish a completed Result to another thread, but Result does not create that happens-before relation by itself. Avoid using a data race as a demonstration; C++ gives such a program undefined behavior. See [ownership](/docs/standard/results/#ownership) for borrowed references and [moving](/docs/standard/results/#moving-and-consuming) for single consumption.
