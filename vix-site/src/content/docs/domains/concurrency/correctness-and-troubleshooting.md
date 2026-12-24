## Correctness and troubleshooting {#correctness-and-troubleshooting}

Concurrency is about operations that can overlap; parallel execution is possible only when workers and hardware allow it. Asynchronous submission means the caller does not wait for the work body to finish in `submit()`. It does not make every API call nonblocking: submission allocates and locks, cancellation may run callbacks, and shutdown joins threads. A task is a submitted callable, not a dedicated thread.

| Symptom | Contract to check | Action |
| --- | --- | --- |
| Submission returns [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) | All admitted slots may be occupied, including entries being retired. | Bound producers or retry under an application policy; never busy-loop without considering progress. |
| `wait()` returns [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) | A resource worker or cancellation callback attempted to wait on unfinished work. | Return to the worker loop; coordinate through terminal notifications or an external owner. |
| `ready()` is true but a callback has not run | Work publication and notification quiescence are separate. | Wait on the registration, or reset it, before releasing callback captures. |
| Shutdown appears stuck | Running work and synchronous cancellation callbacks must return. | Ensure callables observe cancellation and do not block indefinitely; an external owner must coordinate shutdown. |
| Result differs between runs | Worker scheduling and cancellation races affect order. | Synchronize shared data and avoid relying on output or execution order. |
| No diagnostic appears despite corruption | C++ data races and dangling references need not produce a Vix error. | Check capture lifetime and use C++ synchronization; use appropriate sanitizers during development. |

A *data race* is conflicting unsynchronized access to shared memory and has undefined behavior in C++. A *race condition* is a logical outcome that depends on ordering and can exist even in a data-race-free program. Deadlock means progress is blocked by a dependency cycle; starvation means some work may wait indefinitely despite other work progressing. Vix prevents a direct worker wait on unfinished work but does not analyze all user-level dependencies, locks or external I/O. It does not detect every lost wake-up, use-after-free, livelock or priority inversion.

For example, two accepted callables may print in either order. A terminal transcript showing one order is one observation, not a promise. Prefer a latch or other deterministic coordination for required ordering. Repeating a program successfully does not establish that all interleavings are safe. An absence of ThreadSanitizer findings is useful evidence, not a proof of correctness.

### Operational errors {#correctness-and-troubleshooting--operational-errors}

Errors in `vix::concurrency::errors` are [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values with domain `vix.concurrency` and numeric codes. They are runtime values, not Toolchain diagnostic IDs or C++ exceptions. Creation and admission failures appear in `Result`; accepted work failures appear in `Completion`; notification failures appear through registration `wait()` or `reset()`. See the [error identity reference](/docs/reference/concurrency/errors/) for each code and correction.

A callable exception is translated to [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/) in an exception-enabled build. A notification callback exception is reported separately as [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/). In builds without exceptions, user callables must not throw. Process termination from violated contracts or allocation policy is not a recoverable `Result`.

### A failed callable after a successful wait {#correctness-and-troubleshooting--a-failed-callable-after-a-successful-wait}

In an exception-enabled build, a catchable exception leaving an accepted callable becomes a failed [`Completion<int>`](/docs/reference/standard/types/completion/) with [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/). The separate [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) result succeeds because terminal publication was observed. This complete program was compiled and run on Linux x86-64 with Vix 3.0.2, exiting with status zero. It requires C++ exceptions; it is not a no-exceptions example.

**main.cpp**

```cpp
#include <stdexcept>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]() -> int
    {
        throw std::runtime_error("example failure");
    });
    if (!submitted)
    {
        return 2;
    }
    auto observed = submitted.value().wait();
    auto taken = submitted.value().take_completion();
    auto stopped = resource.shutdown();
    if (!observed || !taken || !stopped)
    {
        return 3;
    }
    bool failed = taken.value().status() == vix::CompletionStatus::Failure &&
                  taken.value().error().identity() == vix::concurrency::errors::worker_exception;
    return vix::print("wait succeeded:", static_cast<bool>(observed), "worker exception:", failed) ? 0 : 4;
}
```

```console
$ vix main.cpp
wait succeeded: true worker exception: true
```

<a id="correctness-and-troubleshooting--source-code"></a><a id="correctness-and-troubleshooting--related-documentation"></a>
