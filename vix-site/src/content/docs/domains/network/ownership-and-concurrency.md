## Ownership, lifetime and simultaneous operations {#ownership-and-concurrency}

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

### Borrowed spans and terminal completion {#ownership-and-concurrency--borrowed-spans-and-terminal-completion}

[`send()`](/docs/reference/network/types/tcpconnection/#send) receives a `std::span<const std::byte>`: the span does not own the bytes. A local array remains safe while a synchronous [`run()`](/docs/reference/network/functions/run/) call waits, provided no other thread changes it. In coroutine code, the array or vector must live in a frame or owner that outlives the pending operation. Do not resize a vector, move its storage or modify its bytes before completion. A request to cancel does not end the borrow; observing the terminal [`Completion`](/docs/reference/standard/types/completion/) does.

[`receive()`](/docs/reference/network/types/tcpconnection/#receive) similarly borrows writable storage. The application must avoid reading, writing, reallocating or destroying that storage while the operation can still write into it. On success, inspect only the returned count. On failure or cancellation, do not assume the buffer holds a complete application message. C++ synchronization is still needed when another thread observes application state.

A [`Result<TcpConnection>`](/docs/reference/standard/types/result/) or `Completion<TcpConnection>` owns its successful connection value. Calling `take()` transfers that value into a move-only local object; inspect each containing state before transferring. The local connection then owns the socket and must outlive operations using it. A copied [`Endpoint`](/docs/reference/network/types/endpoint/) is independent of its source, while the reference from `Endpoint::address()` remains tied to that particular endpoint value.
