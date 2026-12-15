# Concurrency — Bounded work, completion and coordination

Concurrency is about coordinating operations whose lifetimes overlap, not about guaranteeing that all of them run simultaneously. Parallel execution is one possible consequence when the platform has several workers; a program with one worker may still have many accepted tasks waiting for service. Vix Concurrency exposes these distinctions through `ExecutionResource`, `WorkHandle<T>`, `WorkContext` and one-shot readiness notifications. A developer can submit work, observe it and request cancellation without assuming that scheduling order, callback timing or thread termination is deterministic.

## Creating a bounded execution resource

`ExecutionResource::create(Options)` returns `Result<ExecutionResource>`, with `max_concurrency` setting the configured worker count and `max_pending` limiting accepted backlog. The default resource uses one worker and no pending capacity; a zero worker count is invalid configuration. The resource owns its workers and execution state, making capacity a deliberate policy rather than allowing an unchecked global queue to consume memory under load. Admission can fail with `errors::capacity_exhausted`, and submission can fail when shutdown has closed admission or the platform does not support the requested native workers. Successfully constructing the resource is a resource-lifetime obligation, not merely obtaining a scheduling function.

The maximum *accepted* work is related to workers plus pending slots, but the exact point at which a previously pending entry ceases to occupy capacity depends on the execution-state transitions. A cancelled pending task may continue to occupy an admission slot until the responsible worker retires it. This matters when building retry logic: an immediate retry after cancellation can still encounter capacity exhaustion. Never turn an admission failure into an unbounded busy loop; use upstream backpressure or application-level control of outstanding work instead.

## Submitting callables and normalizing their outcomes

`submit(callable)` and `submit(WorkOptions, callable)` accept a compatible callable that can be invoked with no arguments or with `WorkContext&`. When both call forms are valid, the context form takes priority; the context exposes `cancellation_token()` and `stop_requested()`. A callable may return a plain value, `void`, `Result<T>` or `Completion<T>`, which the Domain normalizes into the work handle's terminal `Completion<T>`. A `WorkHandle<T>` does not itself contain a completed value at submission time; it represents accepted work whose lifecycle may still be pending, running, completing or terminal.

Accepted callables must meet the header's compile-time move/destruction requirements, and their successful payloads must satisfy the one-shot observation constraints. Unsupported nested outcomes are intentionally rejected rather than silently producing confusing `Result<Completion<Result<T>>>` structures. The implementation performs admission before transferring an rvalue callable into accepted work, so rejected submissions do not consume its original value according to the stated admission contract. Application code should nevertheless avoid borrowing short-lived stack objects into work that could outlive them, particularly when using lambdas that capture references.

## Waiting and taking completion

`WorkHandle<T>` is copyable, allowing more than one observer to request cancellation or check readiness, but the final `Completion<T>` can be **taken once** across all handle copies. `ready()` is a nonblocking observation, `wait()` blocks until terminal completion when such a wait is permitted, and `try_take_completion()` can return an empty optional if the work is not yet ready. `take_completion()` combines waiting with one-shot extraction and reports errors such as `completion_already_taken` if another observer won the extraction race. The caller must check both the outer `Result` and the inner `Completion` status; these values describe different failure layers.

Waiting from the resource's own worker can create deadlock if the outstanding task needs that worker to run, and the implementation reports `would_deadlock` for prohibited waits. Cancellation callback contexts have similar restrictions. Avoid designing callbacks that synchronously wait for work requiring resources they already own; instead build a dependency flow or arrange for observation from a safe external thread. Copying a handle does not give you another copy of a move-only result, and destroying a handle is not a cancellation or detach command.

## Cooperative cancellation and pending work

`request_cancel()` requests a stop on a valid, nonterminal task and returns whether the request was newly recorded. A pending task can be cancelled before invocation and publish `Completion<T>::cancelled()` without calling its function. Once a callable is running, cancellation is cooperative: `WorkContext::stop_requested()` can be checked at suitable intervals, but a task that ignores the token may still finish successfully or fail on its own. Rewriting every completion as cancelled merely because a request was observed would violate the operation's actual outcome contract. See [Standard Cancellation](/docs/standard/cancellation) and [Completion](/docs/standard/completion).

## Deadlines and races

`WorkOptions` optionally holds a monotonic `Deadline`. A deadline that has already expired can reject submission with `errors::deadline_expired` before admission; an accepted task that expires while pending may reach terminal completion with that error without running its callable. For a task already running, deadline observation requests cooperative cancellation rather than forcibly interrupting the thread. This distinction means that the same configured deadline can lead to different outcomes depending on the task's actual phase. When tests involve scheduling races, validate permitted result sets and invariants instead of asserting a specific worker ordering that the public contract does not guarantee.

The deadline observer is a resource-level implementation facility and its timing is best effort, not a real-time scheduling guarantee. A long-running task that does not cooperate with cancellation may continue beyond the requested boundary; the boundary is not a CPU quota, thread kill switch or guarantee of prompt shutdown. Applications needing hard isolation should consider process-level or host-level policies separately from the Concurrency Domain. Read the [Time and Deadlines](/docs/standard/time-and-deadlines) chapter for the monotonic clock model.

## One-shot completion notifications

`WorkHandle<T>::on_ready(callback)` atomically checks readiness and either records a callback or reports that the task was already terminal. The result is `ReadySubscription`, whose `already_ready()` tells the caller whether there was no callback registration to take. Otherwise `take_registration()` yields a move-only `NotificationRegistration` governing callback lifetime. An accepted callback runs exactly once on a worker of the originating `ExecutionResource`, never inline on the registering thread, and may return `void` or `Result<void>`. A callback's failure or escaped exception is a notification outcome and does **not** replace the work's own completion value.

A registration supports `deactivate()` for nonblocking deactivation, `wait()` for observing callback completion and `reset()` for deactivation with quiescence where safe. Nonblocking deactivation cannot guarantee an already-running callback has stopped accessing its captures. Destroying a live registration normally provides RAII cleanup and waits for quiescence, with special nonblocking behavior during self-destruction to avoid deadlock. Self-reset from its own callback reports `would_deadlock`, and concurrent moves or destruction of the registration object must not race with its methods. Callback capture lifetimes and absence of lock cycles are essential design responsibilities, not implementation trivia.

## Shutdown and lifecycle

`shutdown()` closes work admission, requests cancellation of accepted tasks and waits for worker and notification quiescence. `is_shutdown()` reports that admission is closed; it does not prove the workers have finished. Shutdown attempts from an owned worker, cancellation callback or notification callback can be rejected to avoid self-deadlock, and reentrant shutdown is a separately recognized error. Resource destruction must respect accepted work lifetimes, but a task that ignores cancellation can make shutdown wait indefinitely. Never advertise shutdown as a way to terminate arbitrary C++ code safely.

The owning resource is separate from its handles: an accepted work item's state remains observable through the handle, while admission and progress belong to the resource. When shared mutable state is accessed from several submitted tasks, users still need normal C++ synchronization or carefully designed message ownership. An execution resource is not a data-race prevention mechanism. The [Resources and Ownership](/docs/standard/resources-and-ownership) chapter explains the general lifetime principles used here.

## Platform availability

The native implementation is used on supported Linux, macOS, Windows and admitted Android configurations. Under the current WASI Preview 2 target, creation of a native `ExecutionResource` reports `errors::execution_unavailable`; the Domain does not silently create browser workers or pretend cooperative Network polling is equivalent to a thread pool. Different targets also affect scheduling and actual runtime test coverage, so test your chosen configuration rather than extrapolating results from one desktop compiler. See the [Portability matrix](/docs/portability) and [WebAssembly](/docs/portability/webassembly) pages.

## Worked programs

The examples below deliberately exercise different parts of the contract: result normalization and one-shot observation, pending versus running cancellation, and one-shot readiness callbacks. Observed interleavings vary with the scheduler even if the terminal result identities remain constrained. Each file is a complete program rather than pseudocode, but its command and output need qualification against the actual linked Vix Concurrency target in the target build.

### Worked example: `submit_work.cpp`

This demonstration uses two configured workers and shares a `WorkHandle` between observers to show that copying a handle cannot duplicate its terminal payload.

```cpp title="examples/concurrency/submit_work.cpp"
/**
 * @file submit_work.cpp
 * @brief Submits bounded concurrent work and observes Vix completions.
 *
 * A WorkHandle is copyable, but its Completion can be taken only once.
 */

#include <vix/concurrency.hpp>

#include <iostream>

int main()
{
  using namespace vix::concurrency;

  // Two workers may execute concurrently; two more tasks may wait in the queue.
  auto created = ExecutionResource::create({2, 2});
  if (!created)
  {
    std::cerr << "Cannot create resource: " << created.error().message() << '\n';
    return 1;
  }
  auto resource = created.take();

  // A task may return an ordinary value ...
  auto first = resource.submit([] { return 6 * 7; });
  if (!first)
  {
    std::cerr << "First submission failed: " << first.error().message() << '\n';
    return 1;
  }

  // ... or a Vix Result<T>. Both become Completion<T> on observation.
  auto second = resource.submit([](WorkContext &context) -> vix::Result<int>
  {
    if (context.stop_requested())
      return vix::Error{errors::resource_shutting_down, "work was asked to stop"};
    return 10 + 20;
  });
  if (!second)
  {
    std::cerr << "Second submission failed: " << second.error().message() << '\n';
    return 1;
  }

  auto answer = first.take();
  auto other_observer = answer; // Both handles refer to the same task.
  if (!other_observer.wait())
  {
    std::cerr << "Waiting for the first task failed.\n";
    return 1;
  }

  auto first_result = answer.take_completion();
  if (!first_result || first_result.value().status() != vix::CompletionStatus::Success)
  {
    std::cerr << "The first task did not succeed.\n";
    return 1;
  }
  std::cout << "First result: " << first_result.value().take() << '\n';

  // Copying a handle does not duplicate the result.
  auto taken_again = other_observer.try_take_completion();
  if (taken_again ||
      taken_again.error().identity() != errors::completion_already_taken)
  {
    std::cerr << "Expected the completion to be single-consumer.\n";
    return 1;
  }

  auto second_result = second.value().take_completion();
  if (!second_result || second_result.value().status() != vix::CompletionStatus::Success)
  {
    std::cerr << "The second task did not succeed.\n";
    return 1;
  }
  std::cout << "Second result: " << second_result.value().take() << '\n';

  if (!resource.shutdown())
  {
    std::cerr << "Resource shutdown failed.\n";
    return 1;
  }
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_concurrency_submit_work -j2
./.vix-example-build/example_concurrency_submit_work
```

```text title="Observed stdout — Linux/GCC, source snapshot"
First result: 42
Second result: 30
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode.

### Worked example: `cancel_deadline.cpp`

This demonstration uses a gate to make a pending task state observable. It checks immediate expiration and separates pending cancellation from a running task that must cooperate.

```cpp title="examples/concurrency/cancel_deadline.cpp"
/**
 * @file cancel_deadline.cpp
 * @brief Demonstrates pending-task cancellation, cooperative stop, and deadlines.
 *
 * Cancellation does not forcibly interrupt a running callable.
 * An already-expired deadline rejects submission before admission.
 */

#include <vix/concurrency.hpp>

#include <condition_variable>
#include <iostream>
#include <memory>
#include <mutex>

namespace
{
  // A gate keeps the sole worker busy so another task stays pending.
  struct Gate
  {
    std::mutex mutex;
    std::condition_variable changed;
    bool started = false;
    bool released = false;

    void worker_wait()
    {
      std::unique_lock lock(mutex);
      started = true;
      changed.notify_all();
      changed.wait(lock, [this] { return released; });
    }

    void wait_until_started()
    {
      std::unique_lock lock(mutex);
      changed.wait(lock, [this] { return started; });
    }

    void release()
    {
      {
        std::lock_guard lock(mutex);
        released = true;
      }
      changed.notify_all();
    }
  };
} // namespace

int main()
{
  using namespace vix::concurrency;

  // One running task and at most one queued task.
  auto created = ExecutionResource::create({1, 1});
  if (!created)
  {
    std::cerr << "Resource creation failed: " << created.error().message() << '\n';
    return 1;
  }
  auto resource = created.take();

  // Expiration is checked before the callable is admitted.
  auto expired = resource.submit(
      WorkOptions{vix::Deadline::at(vix::MonotonicClock::now())},
      [] { return 99; });
  if (expired || expired.error().identity() != errors::deadline_expired)
  {
    std::cerr << "Expected an expired deadline to reject submission.\n";
    return 1;
  }
  std::cout << "Expired deadline: task not admitted.\n";

  auto gate = std::make_shared<Gate>();
  auto running_result = resource.submit([gate](WorkContext &context)
  {
    gate->worker_wait();
    // Cancellation is a request. The callable must cooperate to observe it.
    return context.stop_requested()
               ? vix::Completion<int>::cancelled()
               : vix::Completion<int>(42);
  });
  if (!running_result)
  {
    std::cerr << "Could not submit running work.\n";
    return 1;
  }
  auto running = running_result.take();
  gate->wait_until_started();

  // The sole worker is occupied, so this task remains pending.
  auto pending_result = resource.submit([] { return 7; });
  if (!pending_result)
  {
    gate->release();
    std::cerr << "Could not submit pending work.\n";
    return 1;
  }
  auto pending = pending_result.take();

  const bool cancelled_pending = pending.request_cancel();
  const bool cancelled_running = running.request_cancel();
  gate->release(); // Let the running callable finish after seeing the request.

  auto pending_completion = pending.take_completion();
  auto running_completion = running.take_completion();
  if (!cancelled_pending || !cancelled_running ||
      !pending_completion || !running_completion ||
      pending_completion.value().status() != vix::CompletionStatus::Cancelled ||
      running_completion.value().status() != vix::CompletionStatus::Cancelled)
  {
    std::cerr << "Unexpected cancellation result.\n";
    return 1;
  }

  std::cout << "Pending task: cancelled without running.\n";
  std::cout << "Running task: observed cancellation cooperatively.\n";

  if (!resource.shutdown())
  {
    std::cerr << "Resource shutdown failed.\n";
    return 1;
  }
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_concurrency_cancel_deadline -j2
./.vix-example-build/example_concurrency_cancel_deadline
```

```text title="Observed stdout — Linux/GCC, source snapshot"
Expired deadline: task not admitted.
Pending task: cancelled without running.
Running task: observed cancellation cooperatively.
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode.

### Worked example: `notifications.cpp`

This program registers one-shot callbacks and explicitly manages their registrations. It illustrates why callback quiescence, readiness and taking the work result are different concepts.

```cpp title="examples/concurrency/notifications.cpp"
/**
 * @file notifications.cpp
 * @brief Demonstrates one-shot work completion notifications in Vix.
 *
 * Shows on_ready(), ReadySubscription, NotificationRegistration,
 * waiting for a callback, and deactivating a notification.
 */

#include <vix/concurrency.hpp>

#include <atomic>
#include <condition_variable>
#include <iostream>
#include <mutex>

namespace
{
  // Keeps a worker busy until the main thread has registered a callback.
  struct Gate
  {
    std::mutex mutex;
    std::condition_variable changed;
    bool started = false;
    bool released = false;

    void block()
    {
      std::unique_lock lock(mutex);
      started = true;
      changed.notify_all();
      changed.wait(lock, [this] { return released; });
    }

    void wait_until_started()
    {
      std::unique_lock lock(mutex);
      changed.wait(lock, [this] { return started; });
    }

    void release()
    {
      {
        std::lock_guard lock(mutex);
        released = true;
      }
      changed.notify_all();
    }
  };
} // namespace

int main()
{
  using namespace vix::concurrency;

  auto created = ExecutionResource::create({1, 1});
  if (!created)
  {
    std::cerr << "Resource creation failed: " << created.error().message() << '\n';
    return 1;
  }
  auto resource = created.take();

  Gate first_gate;
  auto submitted = resource.submit([&first_gate]
  {
    first_gate.block();
    return 42;
  });
  if (!submitted)
  {
    std::cerr << "Work submission failed: " << submitted.error().message() << '\n';
    return 1;
  }
  auto work = submitted.take();
  first_gate.wait_until_started();

  std::atomic<unsigned> notifications{0};

  // on_ready() atomically observes completion or registers one callback.
  // An accepted callback executes once on an ExecutionResource worker.
  auto subscribed = work.on_ready([&notifications]() noexcept
  {
    notifications.fetch_add(1, std::memory_order_relaxed);
  });
  if (!subscribed)
  {
    first_gate.release();
    std::cerr << "Notification registration failed: "
              << subscribed.error().message() << '\n';
    return 1;
  }

  auto subscription = subscribed.take();
  if (subscription.already_ready())
  {
    first_gate.release();
    std::cerr << "Work unexpectedly completed before registration.\n";
    return 1;
  }

  // Take the registration so its lifetime remains under our control.
  // Leaving it inside ReadySubscription would deactivate it on destruction.
  auto taken = subscription.take_registration();
  if (!taken)
  {
    first_gate.release();
    std::cerr << "Could not take notification registration.\n";
    return 1;
  }
  auto registration = taken.take();

  first_gate.release(); // The task can now complete and trigger its callback.

  // Wait for the callback itself to finish, not just the work item.
  auto notified = registration.wait();
  if (!notified)
  {
    std::cerr << "Notification callback failed: " << notified.error().message() << '\n';
    return 1;
  }

  auto completed = work.take_completion();
  if (!completed || completed.value().status() != vix::CompletionStatus::Success ||
      completed.value().take() != 42 ||
      notifications.load(std::memory_order_relaxed) != 1)
  {
    std::cerr << "Unexpected work or notification result.\n";
    return 1;
  }
  std::cout << "Work completed; notification executed once.\n";

  // A late subscriber observes readiness; its callback is not invoked.
  auto late = work.on_ready([]() noexcept {});
  if (!late || !late.value().already_ready())
  {
    std::cerr << "Expected an already-ready subscription.\n";
    return 1;
  }
  std::cout << "Late subscription: already ready.\n";

  if (!registration.reset())
  {
    std::cerr << "Could not reset the completed registration.\n";
    return 1;
  }

  // Deactivation prevents a not-yet-started callback from running.
  Gate second_gate;
  auto second_submitted = resource.submit([&second_gate]
  {
    second_gate.block();
    return 7;
  });
  if (!second_submitted)
  {
    std::cerr << "Second submission failed.\n";
    return 1;
  }
  auto second_work = second_submitted.take();
  second_gate.wait_until_started();

  std::atomic<unsigned> suppressed{0};
  auto second_subscription = second_work.on_ready([&suppressed]() noexcept
  {
    suppressed.fetch_add(1, std::memory_order_relaxed);
  });
  if (!second_subscription)
  {
    second_gate.release();
    std::cerr << "Second notification registration failed.\n";
    return 1;
  }

  auto second_registration_result = second_subscription.value().take_registration();
  if (!second_registration_result)
  {
    second_gate.release();
    std::cerr << "Could not take the second registration.\n";
    return 1;
  }
  auto second_registration = second_registration_result.take();
  second_registration.deactivate(); // Nonblocking; safe before the work finishes.
  second_gate.release();

  auto second_completion = second_work.take_completion();
  auto settled = second_registration.wait();
  if (!second_completion ||
      second_completion.value().status() != vix::CompletionStatus::Success ||
      !settled || suppressed.load(std::memory_order_relaxed) != 0)
  {
    std::cerr << "Deactivated callback ran or work failed.\n";
    return 1;
  }
  std::cout << "Deactivated notification: callback not executed.\n";

  if (!resource.shutdown())
  {
    std::cerr << "Resource shutdown failed.\n";
    return 1;
  }
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_concurrency_notifications -j2
./.vix-example-build/example_concurrency_notifications
```

```text title="Observed stdout — Linux/GCC, source snapshot"
Work completed; notification executed once.
Late subscription: already ready.
Deactivated notification: callback not executed.
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode.

## Designing concurrent services

Choose resource capacity according to memory and latency budgets, not just the maximum number of CPU cores. Use a bounded backlog so a producer can receive a visible admission failure and apply backpressure instead of accumulating unlimited work. Make cancellation checkpoints meaningful and choose what application state must be committed before a task can acknowledge cancellation. Keep callback lifetimes short, make shared data synchronization explicit, and ensure that shutdown happens outside owned worker callbacks. The result should remain comprehensible even when scheduling order changes, because no useful concurrent application can rely on the accidental ordering of one test run. The [Concurrency reference](/docs/reference/concurrency) enumerates the precise API surface and error identities.
