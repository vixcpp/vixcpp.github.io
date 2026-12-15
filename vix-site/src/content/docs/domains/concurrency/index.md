# Concurrency

The public Concurrency Domain centers on `<vix/concurrency/ExecutionResource.hpp>`. `ExecutionResource::create(Options)` owns a bounded set of native work workers. `max_concurrency` must be positive; `max_pending` allows additional accepted waiting work. The total admission capacity is their checked sum. Defaults are one worker and no pending allowance. An invalid configuration or unavailable execution capability returns an error instead of creating an unbounded queue. WASI Preview 2 currently reports execution unavailable rather than creating native threads.

## Submit and observe work

`submit(callable)` or `submit(WorkOptions, callable)` returns a `Result<WorkHandle<T>>` on admission. A callable may accept `WorkContext&` or no arguments; it may return a value, `void`, `Result<T>`, or `Completion<T>`. The resource normalizes these to a terminal completion. A rejected rvalue is not moved into execution and never runs. A borrowed capture must remain valid until the accepted work has terminalized, even if its handle is no longer being actively observed.

`WorkHandle::ready()` observes readiness; `wait()` waits for completion, and `take_completion()` retrieves the terminal result once. `try_take_completion()` avoids blocking when not ready. `on_ready()` registers a notification with explicit retirement through its registration object. Do not destroy callback captures while a notification can still access them. A handle's `request_cancel()` asks its work to stop cooperatively; `WorkContext::stop_requested()` and `cancellation_token()` let the callable observe that request.

`WorkOptions::deadline` is an absolute monotonic deadline. Work still pending when it expires is not invoked. Running work receives a cancellation request, but the callable's eventual result remains authoritative. A deadline is not a safe way to forcibly stop an arbitrary C++ function.

## Shutdown and resource ownership

`shutdown()` closes admission, cancels pending work, asks running work to stop, drains notifications, and joins its threads. It can wait indefinitely for a noncooperative callable or blocking callback. `is_shutdown()` only reports that admission is closed; it does not prove worker quiescence. Destroying a live resource from one of its own workers or another unsafe shutdown context is a contract fault. Keep an external owner until explicit shutdown completes.

Bounded worker count does not establish application data-race freedom. Synchronize shared state accessed by concurrent callables and by the network progression thread. Resource capacity does not bound memory allocated inside a callable or by third-party libraries.
