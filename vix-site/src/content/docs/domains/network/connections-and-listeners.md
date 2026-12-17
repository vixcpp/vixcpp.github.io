# Connections and listeners

`Provider::listen(endpoint, ListenOptions)` synchronously creates, binds and starts a TCP listener. `ListenOptions::backlog` defaults to 128 and must be nonzero; the native platform may limit the effective queue. Port zero requests an OS-assigned port. Binding can fail because an address is in use, unavailable or inaccessible. The returned [`TcpListener`](/docs/reference/network/types/tcplistener/) owns the listening resource. `local_endpoint()` is a snapshot of the actual bound endpoint; its value remains usable after the listener closes.

### Listener restart in Vix 3.0.1

On supported POSIX hosts, a Vix 3.0.0 listener could fail to bind again immediately to its previous endpoint with `EADDRINUSE` after an accepted connection closed. For example, a server that sent the first TCP close and then stopped its listener could leave the endpoint temporarily unavailable. Vix 3.0.1 configures address reuse on listening sockets before `bind()`, allowing that restart when the prior listener is closed. A second live listener on the same endpoint still conflicts; Vix does not enable shared-port listening. Windows uses a separate socket policy. See the [`TcpListener` reference](/docs/reference/network/types/tcplistener/) for ownership and closure.

For an existing `provider`, bind a loopback endpoint with port zero and inspect the port assigned by the operating system. This fragment assumes `requested` was constructed with a valid local address:

```cpp
auto opened = provider.listen(requested);
if (!opened)
{
    return;
}

auto listener = opened.take();
auto bound = listener.local_endpoint();
if (!bound)
{
    // The listener's destructor releases it on this failure path.
    return;
}

const auto port = bound.value().port();
// Use port while the listener remains open; close it when admission ends.
auto closed = listener.close();
if (!closed)
{
    return;
}
```

The returned port is a local endpoint fact, not proof that a remote program can reach the listener. An application using the port for admission would perform its accept operations before calling `close()`.

`Provider::connect(endpoint, options)` returns a lazy [`Operation<TcpConnection>`](/docs/reference/network/types/operation/). The destination port must be nonzero. When started, the engine creates a native socket and attempts to connect. Completion success transfers a [`TcpConnection`](/docs/reference/network/types/tcpconnection/) to the caller. Refusal, route failure, deadline, cancellation or provider shutdown can instead terminalize the operation. A parsed endpoint does not guarantee a reachable peer. A successful connection only confirms that the transport establishment completed; it does not authenticate the remote program or guarantee the next transfer.

`listener.accept(options)` is also lazy. Success transfers one independent connection while the listener stays open for further accepts. Closing the listener does not close connections that were already accepted. Only one accept may be active on one listener; starting a second active accept violates the contract and the current implementation terminates. Closing a listener with an active accept returns [`operation_in_progress`](/docs/reference/network/errors/operation_in_progress/). Let the operation reach terminal completion through a peer, cancellation or deadline before closure.

The order in the [loopback example](/docs/domains/network/getting-started/) works because `listen()` finishes binding before `connect()` starts, and the OS can queue a pending connection before the application calls `accept()`. It is not a general guarantee about relative scheduling of independent network operations. Listener closure releases its own socket; accepted connections need their own closure policy.

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/include/vix/network/Provider.hpp): launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/include/vix/network/TcpConnection.hpp): stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/Network.cpp): connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/Engine.cpp): readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
