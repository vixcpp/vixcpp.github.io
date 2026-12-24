## Providers and progress {#providers-and-progress}

A [`Provider`](/docs/reference/network/types/provider/) owns the engine that registers sockets, receives readiness events, processes deadlines and cancellation, and schedules operation continuations. The public Network target depends on Vix Standard. It does not link the Concurrency Domain, Process, TLS or HTTP as prerequisites for ordinary TCP use. The current Linux backend uses `epoll` and `eventfd`; macOS selects `kqueue`, Windows selects Winsock polling, and Android uses the Linux-family provider. These are implementation choices, not a promise that applications see identical timing.

| Mode | Construction | Progress | Thread boundary |
| --- | --- | --- | --- |
| Background | `Provider::create()` | Reactor thread and continuation workers progress operations. | A continuation can resume on a Network worker; do not assume the submitting thread. |
| Cooperative | `Provider::create_cooperative()` | The owner calls nonblocking `poll()` repeatedly, or `run()` drives blocking turns. | Provider, resources and public operations are confined to the creating thread. Moving the Provider does not change its owner. |

Constructing an `Operation<T>` does not start it. Consuming it through `co_await` or [`run(provider, operation)`](/docs/reference/network/functions/run/) registers and starts it. An operation may finish during startup, before a coroutine actually suspends. `poll()` reports progress actions, not bytes, connections or completions. It may return zero while work remains pending. It cannot be called recursively, from another thread on a cooperative provider, or on a background provider. A cooperative program that stops polling cannot rely on cancellation, deadlines or I/O to progress.

For an existing cooperative provider with outstanding work, a caller on its owner thread can drive one nonblocking turn and inspect whether that turn itself failed:

```cpp
auto progressed = provider.poll();
if (!progressed)
{
    // Handle provider progress failure.
    return;
}

// progressed.value() counts progress actions, not completed operations.
```

The caller must continue driving the provider while operations remain outstanding. A single zero result does not establish that the operation has completed or become impossible to complete.

The cooperative `run()` helper can drive a single operation for synchronous top-level code where supported. On WASI Preview 2, background creation and blocking `run()` are unsupported; cooperative `poll()` is the intended source-level path, but its runtime behavior remains unverified here.

`run()` returns `Result<Completion<T>>`. Outer failure means runner admission or setup failed, for example a stopped provider or a call from a forbidden progress context. Inner failure means the operation started and reported a transport or deadline error. `run()` blocks the caller and is not a general task scheduler; a remote peer that never makes progress can keep it waiting unless the operation has an effective deadline or cancellation policy. Do not call it recursively from a provider continuation.

### Drive two operations on one thread {#providers-and-progress--drive-two-operations-on-one-thread}

This complete example uses a cooperative [`Provider`](/docs/reference/network/types/provider/). The small `Observed<T>` coroutine is application code: Network does not provide a general `Task` type. Its frame owns the returned [`Completion<T>`](/docs/reference/standard/types/completion/) and is destroyed only after the operation is terminal. `connect()` and `accept()` start when the two coroutines reach `co_await`; the owner thread then calls [`poll()`](/docs/reference/network/types/provider/#poll) until both complete. A five-second [`Deadline`](/docs/reference/standard/types/deadline/) bounds each operation, but an expired deadline still needs provider progression before it is observed.

Save this file as **main.cpp**:

```cpp
#include <chrono>
#include <coroutine>
#include <exception>
#include <optional>
#include <thread>
#include <utility>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>

template <class T>
struct Observed
{
    struct promise_type;
    using Handle = std::coroutine_handle<promise_type>;

    struct promise_type
    {
        std::optional<vix::Completion<T>> completion;
        Observed get_return_object() { return Observed{Handle::from_promise(*this)}; }
        std::suspend_never initial_suspend() noexcept { return {}; }
        std::suspend_always final_suspend() noexcept { return {}; }
        void return_value(vix::Completion<T> value) { completion.emplace(std::move(value)); }
        void unhandled_exception() { std::terminate(); }
    };

    Handle handle;
    explicit Observed(Handle value) : handle(value) {}
    Observed(const Observed &) = delete;
    Observed(Observed &&) = delete;
    ~Observed() { handle.destroy(); }
    bool done() const { return handle.done(); }
    vix::Completion<T> take() { return std::move(*handle.promise().completion); }
};

template <class T>
Observed<T> observe(vix::network::Operation<T> operation)
{
    co_return co_await std::move(operation);
}

int main()
{
    using namespace vix::network;
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 1;
    }
    auto endpoint = Endpoint::create(address.take(), 0);
    if (!endpoint)
    {
        return 2;
    }
    auto created = Provider::create_cooperative();
    if (!created)
    {
        return 3;
    }
    auto provider = created.take();
    auto listening = provider.listen(endpoint.value());
    if (!listening)
    {
        return 4;
    }
    auto listener = listening.take();
    auto local = listener.local_endpoint();
    if (!local)
    {
        return 5;
    }
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::seconds(5));
    auto accepting = observe(listener.accept(options));
    auto connecting = observe(provider.connect(local.value(), options));
    while (!accepting.done() || !connecting.done())
    {
        auto progress = provider.poll();
        if (!progress)
        {
            // Active awaiters cannot be destroyed before terminal completion.
            std::terminate();
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(1));
    }
    auto accepted = accepting.take();
    auto connected = connecting.take();
    if (accepted.status() != vix::CompletionStatus::Success ||
        connected.status() != vix::CompletionStatus::Success) return 7;
    auto server = accepted.take();
    auto client = connected.take();
    auto a = server.close();
    auto b = client.close();
    auto c = listener.close();
    auto d = provider.shutdown();
    if (!a || !b || !c || !d)
    {
        return 8;
    }
    return vix::print("connected and accepted") ? 0 : 9;
}
```

```console
$ vix main.cpp
connected and accepted
```

The Linux x86-64 execution with Vix 3.0.2 printed the line above and returned zero. The example binds IPv4 loopback and requests an OS-selected port. `poll()` returns a progress-action count; completion is determined by the coroutine handles, not by assuming a positive count means both sockets are ready. If `poll()` fails while the two operations are active, this minimal program terminates explicitly: unwinding would destroy incomplete awaiters and violate their lifetime contract. A production coroutine wrapper needs a deliberate policy for such a fatal progress failure and must keep borrowed storage alive until terminal completion on ordinary paths.
