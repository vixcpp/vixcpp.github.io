## Practical examples {#practical-examples}

These independent programs were compiled and executed on Linux x86-64 with Vix 3.0.2. Save each as `main.cpp` in a separate directory and run it with [`vix main.cpp`](/docs/toolchain/commands/run/). The transcripts show cached runs after compilation; a first run may also display compiler progress. Every printed value below was observed, and each run exited with status zero.

### Value ownership, failure and a copied handle {#practical-examples--value-ownership-failure-and-a-copied-handle}

The resource admits four items: an integer, a noncopyable `std::unique_ptr<int>`, a failed [`Result<int>`](/docs/reference/standard/types/result/), and a successful `Result<void>`. The copied [`WorkHandle<int>`](/docs/reference/concurrency/types/workhandle/) can observe the work but cannot take its completion after the first copy has consumed it.

**main.cpp**

```cpp
#include <memory>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

inline constexpr auto invalid_sample = vix::ErrorIdentity::define<"sample.concurrent">(1);

int main()
{
    auto created = vix::concurrency::ExecutionResource::create({2, 2});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto value = resource.submit([]
    {
        return 42;
    });
    auto pointer = resource.submit([]
    {
        return std::make_unique<int>(7);
    });
    auto failure = resource.submit([]() -> vix::Result<int>
    {
        return vix::Error(invalid_sample);
    });
    auto no_value = resource.submit([]() -> vix::Result<void>
    {
        return vix::Result<void>::success();
    });
    if (!value || !pointer || !failure || !no_value)
    {
        return 2;
    }
    auto copied = value.value();
    auto first = value.value().take_completion();
    auto second = copied.take_completion();
    auto owned = pointer.value().take_completion();
    auto failed = failure.value().take_completion();
    auto empty = no_value.value().take_completion();
    if (!first || !owned || !failed || !empty || !resource.shutdown())
    {
        return 3;
    }
    if (!vix::print("value:", first.value().take()))
    {
        return 4;
    }
    if (!vix::print("second take rejected:", !second && second.error().identity() == vix::concurrency::errors::completion_already_taken))
    {
        return 5;
    }
    if (!vix::print("owned:", *owned.value().take()))
    {
        return 6;
    }
    if (!vix::print("business failure:", failed.value().status() == vix::CompletionStatus::Failure && failed.value().error().identity() == invalid_sample))
    {
        return 7;
    }
    return vix::print("void success:", empty.value().status() == vix::CompletionStatus::Success) ? 0 : 8;
}
```

```console
$ vix main.cpp
value: 42
second take rejected: true
owned: 7
business failure: true
void success: true
```

The error identity `sample.concurrent:1` belongs to this example, not to Vix. It demonstrates a business failure inside the accepted work; the outer admission and completion-observation results succeed. Each `Completion` status is checked before its value is taken. The resource is shut down before the program prints the observed values.

### Notification result is independent of work result {#practical-examples--notification-result-is-independent-of-work-result}

A latch makes the worker wait until the notification has been registered. Its callback executes, sets an atomic flag and returns an application error. [`NotificationRegistration::wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) observes that error, while the work's [`Completion<int>`](/docs/reference/standard/types/completion/) remains successful. Registering after terminal publication reports `already_ready()` and does not call the late callback.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

inline constexpr auto notification_failure = vix::ErrorIdentity::define<"sample.concurrent">(2);

int main()
{
    std::latch started(1);
    std::latch release(1);
    std::atomic<bool> called{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&]
    {
        started.count_down();
        release.wait();
        return 9;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    auto observed = handle.on_ready([&]() -> vix::Result<void>
    {
        called.store(true);
        return vix::Error(notification_failure);
    });
    if (!observed)
    {
        release.count_down();
        return 3;
    }
    auto subscription = observed.take();
    if (subscription.already_ready())
    {
        release.count_down();
        return 4;
    }
    auto acquired = subscription.take_registration();
    if (!acquired)
    {
        release.count_down();
        return 5;
    }
    auto registration = acquired.take();
    release.count_down();
    auto notification = registration.wait();
    auto completion = handle.take_completion();
    auto stopped = resource.shutdown();
    if (!completion || !stopped)
    {
        return 6;
    }
    if (!vix::print("callback called:", called.load()))
    {
        return 7;
    }
    if (!vix::print("callback error:", !notification && notification.error().identity() == notification_failure))
    {
        return 8;
    }
    if (!vix::print("work success:", completion.value().status() == vix::CompletionStatus::Success))
    {
        return 9;
    }
    auto late = handle.on_ready([]
    {
    });
    return vix::print("already ready:", late && late.value().already_ready()) ? 0 : 10;
}
```

```console
$ vix main.cpp
callback called: true
callback error: true
work success: true
already ready: true
```

The callback flag and error are both true because the callback actually ran. The latch establishes registration order; it is not a timing guess. A different worker may execute the callback. Its captured flag remains alive through registration `wait()` and resource shutdown.

For deterministic pending cancellation and saturation, use the complete programs in [cancellation and deadlines](/docs/domains/concurrency/#cancellation-deadlines) and [capacity and shutdown](/docs/domains/concurrency/#capacity-and-shutdown). The [getting started project](/docs/domains/concurrency/#getting-started) processes two chunks with separate workers. [Work and results](/docs/domains/concurrency/#work-and-results) explains each result layer.

### Independent resources and nonblocking consumption {#practical-examples--independent-resources-and-nonblocking-consumption}

These resources have independent workers and capacity. One callable returns a `std::vector<int>`, another returns a cancelled [`Completion<void>`](/docs/reference/standard/types/completion/), and a third returns a successful `Completion<int>` on the other resource. [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) observes the vector work, then [`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) transfers its now-ready outcome without waiting. Each resource is shut down separately. This program was run four times with Vix 3.0.2 on Linux x86-64; each run exited with status zero.

**main.cpp**

```cpp
#include <vector>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto first_created = vix::concurrency::ExecutionResource::create({1, 1});
    auto second_created = vix::concurrency::ExecutionResource::create();
    if (!first_created || !second_created)
    {
        return 1;
    }
    auto first_resource = first_created.take();
    auto second_resource = second_created.take();
    auto values = first_resource.submit([]
    {
        return std::vector<int>{2, 4, 6};
    });
    auto cancelled = first_resource.submit([]
    {
        return vix::Completion<void>::cancelled();
    });
    auto remote = second_resource.submit([]
    {
        return vix::Completion<int>(5);
    });
    if (!values || !cancelled || !remote)
    {
        return 2;
    }
    auto observed = values.value().wait();
    if (!observed)
    {
        return 3;
    }
    auto ready = values.value().try_take_completion();
    auto cancelled_outcome = cancelled.value().take_completion();
    auto remote_outcome = remote.value().take_completion();
    auto first_stopped = first_resource.shutdown();
    auto second_stopped = second_resource.shutdown();
    if (!ready || !ready.value() || !cancelled_outcome || !remote_outcome ||
        !first_stopped || !second_stopped)
    {
        return 4;
    }
    if (ready.value()->status() != vix::CompletionStatus::Success ||
        remote_outcome.value().status() != vix::CompletionStatus::Success)
    {
        return 5;
    }
    const auto numbers = ready.value()->take();
    if (!vix::print("vector size:", numbers.size()))
    {
        return 6;
    }
    if (!vix::print("returned cancellation:", cancelled_outcome.value().status() == vix::CompletionStatus::Cancelled))
    {
        return 7;
    }
    return vix::print("second resource:", remote_outcome.value().take()) ? 0 : 8;
}
```

```console
$ vix main.cpp
vector size: 3
returned cancellation: true
second resource: 5
```

The cancelled outcome comes from the callable's own return, not from a cancellation request. The vector is owned by its terminal completion until `take()` transfers it. The two resources share no implicit queue or cancellation state.

### Read two files on separate workers {#practical-examples--read-two-files-on-separate-workers}

Save this program as `main.cpp` in a new, empty example directory. It uses [Files](/docs/domains/files/) for synchronous file operations and Concurrency for two independent worker invocations. The first run creates `concurrency-left.txt` containing `alpha` and `concurrency-right.txt` containing `beta`, with no trailing newline. It uses exclusive creation and does not overwrite existing files. Both outcomes are checked before taking the strings. The second run detects existing destinations and exits with status 2; Vix prints that exit diagnostic. These runs were observed on Linux x86-64 with Vix 3.0.2.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>
#include <vix/files/Files.hpp>

int main()
{
    using namespace vix::files;
    auto left_path = Path::from_utf8("concurrency-left.txt");
    auto right_path = Path::from_utf8("concurrency-right.txt");
    if (!left_path || !right_path)
    {
        return 1;
    }
    auto left_written = write_utf8(left_path.value(), "alpha", WriteOptions::create_new());
    auto right_written = write_utf8(right_path.value(), "beta", WriteOptions::create_new());
    if (!left_written || !right_written)
    {
        return 2;
    }
    auto created = vix::concurrency::ExecutionResource::create({2, 0});
    if (!created)
    {
        return 3;
    }
    auto resource = created.take();
    auto left = resource.submit([path = left_path.value()]
    {
        return read_utf8(path, ReadLimit{64});
    });
    auto right = resource.submit([path = right_path.value()]
    {
        return read_utf8(path, ReadLimit{64});
    });
    if (!left || !right)
    {
        return 4;
    }
    auto left_result = left.value().take_completion();
    auto right_result = right.value().take_completion();
    auto stopped = resource.shutdown();
    if (!left_result || !right_result || !stopped ||
        left_result.value().status() != vix::CompletionStatus::Success ||
        right_result.value().status() != vix::CompletionStatus::Success)
    {
        return 5;
    }
    return vix::print(left_result.value().take(), right_result.value().take()) ? 0 : 6;
}
```

```console
$ vix main.cpp
Compiling main...
Compiling main 4.60s
alpha beta
$ vix main.cpp
program exited with status 2
```

[`Path::from_utf8()`](/docs/reference/files/types/path/from_utf8/) owns the path spelling. [`write_utf8()`](/docs/reference/files/functions/write_utf8/) with [`WriteOptions::create_new()`](/docs/reference/files/types/writeoptions/create_new/) prevents replacement. Each worker uses [`read_utf8()`](/docs/reference/files/functions/read_utf8/) and [`ReadLimit`](/docs/reference/files/types/readlimit/) to read at most 64 content bytes. The path captures are copies; no borrowed local string is left dangling. These synchronous reads occupy their workers. They do not become nonblocking Files operations, and file-system changes by other processes remain possible. A write failure after one file was created may leave that file; this example does not provide a transaction or automatic cleanup. For a native project that exposes both components, declare `Files` and `Concurrency` in [`[targets.sdk]`](/docs/toolchain/manifests/vix-toml/#field-targets-sdk).
