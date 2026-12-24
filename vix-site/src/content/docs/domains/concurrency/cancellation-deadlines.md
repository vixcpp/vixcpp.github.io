## Cancellation and deadlines {#cancellation-deadlines}

A handle's [`request_cancel()`](/docs/reference/concurrency/types/workhandle/#request-cancel) records a cooperative request. Its boolean return says whether this call newly recorded one; it does not say the callable has stopped. A pending item can terminalize as `Cancelled` without invocation. A running callable receives the request through [`WorkContext::stop_requested()`](/docs/reference/concurrency/types/workcontext/#stop-requested) or its [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/). It must decide whether to return, clean up, or continue. Its eventual return value or result is authoritative. Repeated or late requests return false. A request can block while synchronous cancellation callbacks run. Such callbacks run on the thread delivering cancellation, which may be an application thread or the resource deadline observer. An exception escaping a Standard cancellation callback follows Standard’s fatal callback policy; it is not translated into a work failure.

| Moment of request or expiry | Work body | Observable outcome |
| --- | --- | --- |
| Before admission, with a reached deadline | Not admitted or invoked | Failed submission `Result` with [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/). |
| Pending, cancellation wins | Not invoked | Terminal `Cancelled` completion. |
| Pending, deadline wins | Not invoked | Terminal failure with [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/). |
| Running | Continues until it cooperates or returns | The callable's eventual value, `Result` or `Completion` remains authoritative. |
| After terminal publication | Already finished | A late request does not replace the outcome. |

Cancellation and expiry can race with each other and with work start. The resource synchronizes its state transition so one terminal outcome is published, but the application must accept whichever permissible event wins. A cancelled operation may already have performed side effects.

The program below holds the only worker with a latch, cancels a second accepted item while it is pending, and then releases the worker. The latch establishes ordering; no timing guess is needed.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    using vix::concurrency::ExecutionResource;
    std::latch started(1);
    std::latch release(1);
    std::atomic<int> calls{0};
    auto created = ExecutionResource::create({1, 1});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!first)
    {
        return 2;
    }
    started.wait();
    auto pending = resource.submit([&]
    {
        calls.fetch_add(1);
    });
    if (!pending)
    {
        release.count_down();
        return 3;
    }
    bool requested = pending.value().request_cancel();
    release.count_down();
    auto outcome = pending.value().take_completion();
    auto first_outcome = first.value().take_completion();
    if (!outcome || !first_outcome || !resource.shutdown())
    {
        return 4;
    }
    bool cancelled = outcome.value().status() == vix::CompletionStatus::Cancelled;
    return vix::print(requested, calls.load(), cancelled) ? 0 : 5;
}
```

```console
$ vix main.cpp
true 0 true
```

The three values mean this call recorded cancellation, the pending callable was never invoked, and its completion was cancelled. Initial compilation may print progress. In a race with work start, a running callable could still execute and return a different status.

### A running callable observes the request {#cancellation-deadlines--a-running-callable-observes-the-request}

A running callable can inspect the context and choose its terminal outcome. This example uses latches to ensure the request is recorded before the callable checks it. The latch is ordinary C++ synchronization; cancellation itself does not unblock `release.wait()`.

**main.cpp**

```cpp
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::latch started(1);
    std::latch release(1);
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&](vix::concurrency::WorkContext &context)
    {
        started.count_down();
        release.wait();
        if (context.stop_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        return vix::Completion<int>(42);
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    bool requested = handle.request_cancel();
    release.count_down();
    auto outcome = handle.take_completion();
    if (!outcome || !resource.shutdown())
    {
        return 3;
    }
    bool cancelled = outcome.value().status() == vix::CompletionStatus::Cancelled;
    return vix::print(requested, cancelled) ? 0 : 4;
}
```

```console
$ vix main.cpp
true true
```

The first value reports a newly recorded request. The second reports the `Cancelled` completion explicitly returned by the callable. If it returned `42` instead, the completion would be successful despite the request. Initial compilation may print progress lines.

### Absolute deadlines {#cancellation-deadlines--absolute-deadlines}

[`WorkOptions::deadline`](/docs/reference/concurrency/types/workoptions/#deadline) holds an optional [`Deadline`](/docs/reference/standard/types/deadline/) using the monotonic clock. No deadline means no time constraint. Submission with an already reached deadline fails immediately with [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/) and does not admit work. If pending work expires, it is not invoked and publishes a failed completion with that identity. If running work expires, the observer requests cancellation; it cannot interrupt arbitrary C++ code. Successful completion can race with expiry. Expiry observation has no real-time bound, and a timed-out running callable may continue to hold references and produce side effects.

An already reached deadline is rejected during submission. The following program checks the error identity without depending on a timer firing at an exact instant.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/MonotonicClock.hpp>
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
    vix::concurrency::WorkOptions options;
    options.deadline = vix::Deadline::at(vix::MonotonicClock::now());
    auto submitted = resource.submit(options, []
    {
        return 7;
    });
    bool expired = !submitted && submitted.error().identity() == vix::concurrency::errors::deadline_expired;
    if (!resource.shutdown())
    {
        return 2;
    }
    return vix::print(expired ? "deadline expired" : "unexpected admission") ? 0 : 3;
}
```

```console
$ vix main.cpp
deadline expired
```

An initial invocation may show compilation progress. `submitted` contains no handle because admission failed.

A deadline and a cancellation request are distinct: a deadline is a time boundary, while cancellation is a request recorded in shared state. Neither is a rollback mechanism. Do not release a captured resource merely because a deadline passed; wait for terminal work and, separately, callback quiescence.

### A deadline expires while work is pending {#cancellation-deadlines--a-deadline-expires-while-work-is-pending}

The only worker waits on a latch. The second accepted item has a short absolute deadline, so it can expire without being invoked. The private deadline observer publishes its failure while the worker is still occupied. The main thread then releases the first worker and checks both completions. This program was run four times with Vix 3.0.2 on Linux x86-64; each run exited with status zero and printed the output below. On a severely delayed system, the deadline could already expire during submission, which produces the distinct admission failure described above. The 100 ms value is a test constraint, not a guaranteed observation latency.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::latch started(1);
    std::latch release(1);
    std::atomic<bool> invoked{false};
    auto created = vix::concurrency::ExecutionResource::create({1, 1});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!first)
    {
        return 2;
    }
    started.wait();
    vix::concurrency::WorkOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(100));
    auto pending = resource.submit(options, [&]
    {
        invoked.store(true);
    });
    if (!pending)
    {
        release.count_down();
        return 3;
    }
    auto outcome = pending.value().take_completion();
    release.count_down();
    auto first_outcome = first.value().take_completion();
    auto stopped = resource.shutdown();
    if (!outcome || !first_outcome || !stopped)
    {
        return 4;
    }
    bool expired = outcome.value().status() == vix::CompletionStatus::Failure &&
                   outcome.value().error().identity() == vix::concurrency::errors::deadline_expired;
    return vix::print("pending expired:", expired, "invoked:", invoked.load()) ? 0 : 5;
}
```

```console
$ vix main.cpp
pending expired: true invoked: false
```

The failed `Completion<void>` carries [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/). The atomic flag proves this observed run did not invoke the pending body. `release.count_down()` happens even after the second work item has terminalized, allowing the first worker and [`shutdown()`](/docs/reference/concurrency/types/executionresource/#shutdown) to finish.

### Expiry during execution does not rewrite the return {#cancellation-deadlines--expiry-during-execution-does-not-rewrite-the-return}

The next callable periodically checks its [`WorkContext`](/docs/reference/concurrency/types/workcontext/) while waiting on a C++ condition variable. Its deadline prompts a cooperative stop request, but the callable returns `17`, so its `Completion<int>` is successful. Four bounded Linux x86-64 runs with Vix 3.0.2 printed the result below. The scheduler could instead leave a work item pending until expiry; the pending-failure case is documented above. The 250 ms interval is an example input, not a maximum cancellation latency.

**main.cpp**

```cpp
#include <chrono>
#include <condition_variable>
#include <mutex>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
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
    vix::concurrency::WorkOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(250));
    auto submitted = resource.submit(options, [](vix::concurrency::WorkContext &context)
    {
        std::mutex mutex;
        std::condition_variable wakeup;
        std::unique_lock lock(mutex);
        while (!context.stop_requested())
        {
            wakeup.wait_for(lock, std::chrono::milliseconds(5));
        }
        return 17;
    });
    if (!submitted)
    {
        return 2;
    }
    auto outcome = submitted.value().take_completion();
    auto stopped = resource.shutdown();
    if (!outcome || !stopped)
    {
        return 3;
    }
    bool succeeded = outcome.value().status() == vix::CompletionStatus::Success;
    return vix::print("running returned success:", succeeded) ? 0 : 4;
}
```

```console
$ vix main.cpp
running returned success: true
```

<a id="cancellation-deadlines--source-code"></a><a id="cancellation-deadlines--related-documentation"></a>
