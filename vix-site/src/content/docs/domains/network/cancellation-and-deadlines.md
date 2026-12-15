# Cancellation and deadlines

[`OperationOptions`](/docs/reference/network/types/operationoptions/) contains a Standard cancellation token and an optional monotonic deadline. `std::nullopt` means no deadline. Started connect, accept, receive and send operations observe them through provider progression. A cancellation request can produce a `Cancelled` completion. Expiration produces `Failure` with [`timed_out`](/docs/reference/network/errors/timed_out/). Neither outcome is a command to close the connection, listener or provider, and neither rolls back a previously accepted byte prefix.

The engine arbitrates a native outcome, cancellation and deadline into one terminal completion. In the current implementation, a native result already observed by the reactor has precedence over a pending cancellation or deadline fact. Timing and scheduling can therefore decide which outcome the caller sees when events race. An expired deadline does not promise exact wake-up timing, particularly when a cooperative provider is not being polled. Once terminal completion is observed, the borrowed buffer is no longer used by that operation and the directional slot is released; only then can the caller reuse or free it.

This complete program starts an accept with a short deadline and no connecting peer, then a second accept with an already cancelled token. Each outcome is handled as a completion. It also verifies that provider shutdown is refused while the listener remains open.

```text
network-timeout/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "network-timeout"

[[targets]]
name = "network-timeout"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Network"]
```

**src/main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>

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
    auto created = Provider::create();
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
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(30));
    auto observed = run(provider, listener.accept(options));
    if (!observed)
    {
        return 5;
    }
    bool expired = observed.value().status() == vix::CompletionStatus::Failure &&
        observed.value().error().identity() == timed_out;
    vix::CancellationSource stop;
    (void)stop.request_cancel();
    OperationOptions cancelled_options;
    cancelled_options.cancellation = stop.token();
    auto cancelled_accept = run(provider, listener.accept(cancelled_options));
    bool cancelled = cancelled_accept &&
        cancelled_accept.value().status() == vix::CompletionStatus::Cancelled;
    auto held = provider.shutdown();
    bool dependency_reported = !held && held.error().identity() == provider_in_use;
    if (!listener.close() || !provider.shutdown())
    {
        return 6;
    }
    return vix::print("accept timed out:", expired, "cancelled:", cancelled,
        "provider held:", dependency_reported) ? 0 : 7;
}
```

```console
$ vix build --quiet
$ vix run network-timeout --quiet --diagnostics=off
accept timed out: true cancelled: true provider held: true
```

The transcript records the tested Linux result, not a universal 30 ms wake-up guarantee. A caller should choose a deadline based on its own requirements and still handle a successful accept if a peer arrives as expiry races. The pre-cancelled accept returned a `Cancelled` completion. The subsequent `provider.shutdown()` failure is [`provider_in_use`](/docs/reference/network/errors/provider_in_use/); after `listener.close()`, shutdown succeeds. A `CancellationSource` can instead request cancellation through a token, including from another thread, but a cooperative provider must still be driven by its owner to observe it.

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp) — launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp) — stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp) — connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp) — readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
