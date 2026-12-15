# Ownership, lifetime and simultaneous operations

`Address` and `Endpoint` own value data and can be copied. `Endpoint::address()` returns a borrowed reference valid only while the endpoint object remains alive and unmoved. `Provider`, `TcpListener` and `TcpConnection` are move-constructible, noncopyable owning handles; move assignment is unavailable. After a move, the source is not usable for new network I/O. Some cleanup calls on moved-from listeners or connections succeed, but that does not make their other methods valid.

`Operation<T>` has one consumer. It starts when moved into `run()` or consumed as an rvalue by `co_await`. Its nested `Awaiter` owns the operation state and starter during suspension. Destroying a started, incomplete awaiter violates the lifetime contract; the current implementation terminates. A terminal completion can race with a queued continuation, and the implementation handles abandonment of a terminal but unresumed awaiter. Keep the coroutine frame and any borrowed buffer alive until the operation terminalizes. Moving or destroying a public connection object while another thread is calling through it still requires application synchronization.

| Shared resource | Supported overlap | Boundary requiring coordination |
| --- | --- | --- |
| One connection | One active receive and one active send can progress together. | A second active receive or second active send violates the contract and can terminate. No ordering guarantee for independently attempted overlapping writes is supplied. |
| One listener | An accepted connection is independent of later listener accepts. | Only one active accept on the listener; close waits for the operation to terminalize by returning `operation_in_progress` meanwhile. |
| Borrowed send buffer | The caller retains ownership. | Keep the bytes valid and unchanged until terminal completion. |
| Borrowed receive buffer | The caller retains ownership. | Keep storage valid and writable, without conflicting access, until terminal completion. |
| Cooperative provider | Its owner thread calls `poll()`, runs operations, uses resources and destroys them. | A move does not transfer thread ownership; cross-thread use is rejected or can violate destruction contracts. |
| Background provider | Reactor and continuation workers can progress different operations. | Shared application state still needs ordinary C++ synchronization; a Network completion does not make arbitrary unsynchronized data races safe. |

When a higher-level transport component takes exclusive ownership of a TCP connection, ordinary public operations on the claimed transport can report [`transport_owned`](/docs/reference/network/errors/transport_owned/). That internal lease mechanism is not a public extension API. A connection object or its provider must not be released while an outstanding operation still depends on them.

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
