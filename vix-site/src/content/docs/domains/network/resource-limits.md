# Resource limits and long-running programs

Every listener, connection, pending operation, buffer, queued continuation and provider thread consumes resources. The OS imposes socket and backlog limits; `ListenOptions::backlog` is a request, not an exact queue capacity guarantee. The Network API does not expose a global connection cap, per-peer admission rule, message queue limit, bandwidth quota, retry policy, automatic reconnection or connection pool. An application must bound these according to its workload.

When a peer receives slowly, finite socket buffers create backpressure and a send can remain pending. The caller retains its input buffer until completion. When a peer sends faster than the application receives, OS receive buffers eventually fill; the application still needs to manage its own memory and parsing limits. `receive()` writes only into the supplied span, but that does not bound the memory used by an application that accumulates bytes indefinitely. A malformed length prefix can request excessive allocation unless the protocol validates it.

A useful long-running policy includes an admission limit for accepted connections, an upper bound for each application message, deadlines for operations that should not wait indefinitely, and explicit cleanup of terminal operations and idle resources. Cancellation is cooperative with provider progress and does not retract transferred bytes. A retry can repeat side effects at the peer, so any retry policy belongs to the application protocol.

The engine uses native readiness and worker resources. Its successful operation tests do not establish a universal throughput, latency, memory bound, lock-free property or production qualification. Inspect the platform, compiler and workload for the guarantees your software needs.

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
