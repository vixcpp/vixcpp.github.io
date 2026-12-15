# Providers and progress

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

## Source code

- [Network target configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/CMakeLists.txt): public Standard dependency and platform backend selection.
- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
