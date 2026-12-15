# Shutdown and cleanup

[`TcpConnection::shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) requests a TCP half-close of the local sending direction. A subsequent send fails with [`write_shutdown`](/docs/reference/network/errors/write_shutdown/); receive remains available. A peer can observe EOF after consuming queued bytes. A successful half-close does not prove the remote application processed those bytes. Repeating the call on a write-shutdown open connection succeeds; an active send prevents it with `operation_in_progress`.

[`TcpConnection::close()`](/docs/reference/network/types/tcpconnection/#close) releases the native connection resource and makes both directions unavailable. It refuses while an active send or receive remains; it is not a cancellation shortcut. Repeated closure succeeds unless a native close error was recorded, in which case the error is returned again. Destructor cleanup cannot report close errors. `TcpListener::close()` similarly rejects an active accept, stops new accepts, and leaves previously accepted connections independently usable.

[`Provider::shutdown()`](/docs/reference/network/types/provider/#shutdown) succeeds only after operations have terminalized and dependent listeners and connections have closed or released their leases. The actual implementation returns [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) when dependencies remain. It does not cancel them on behalf of the caller. A cooperative provider must be shut down on its owner thread outside a progress turn. A Provider destructor with live dependencies invokes the implementation's contract-fault path; close and observe resources explicitly.

| Action | Local effect | Peer observation |
| --- | --- | --- |
| `shutdown_write()` | No further local send is permitted; receive remains available. | EOF may be observed after queued bytes are consumed. |
| `TcpConnection::close()` | Releases the local socket when no operation remains active. | The peer's subsequent I/O determines what it can observe; no application acknowledgment is implied. |
| `TcpListener::close()` | Stops new local accepts. | Already accepted connections remain separate. |
| `Provider::shutdown()` | Releases the engine after all dependent resources are gone. | It does not send an application-level completion message. |

```text
finish/observe operations -> close each connection and listener -> Provider::shutdown()
```

Destroying a C++ handle and observing remote closure are separate events. A local close releases its OS resource but does not prove remote receipt, application processing, or peer shutdown. If explicit close or shutdown fails, preserve the error and decide how the application will retire remaining resources.

## Source code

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
