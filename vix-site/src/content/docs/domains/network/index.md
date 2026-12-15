# Network

The Network Domain owns numeric IP addresses, endpoints, TCP listeners, connections, and asynchronous operation progression. `Address::parse()` accepts numeric IPv4 or IPv6, including a valid IPv6 scope identifier; it rejects hostnames and does not perform DNS resolution. `Endpoint::create(address, port)` combines an address with a checked port. An address value by itself does not open a socket.

## Provider and progression

`Provider::create()` starts background progression. `Provider::create_cooperative()` instead creates a thread-free provider whose operations advance only when its owning thread calls the nonblocking `poll()` or the supported `run(provider, operation)` helper. A cooperative provider, its associated resources, and `poll()` are thread-affine; moving the provider does not change that affinity. Do not call `poll()` recursively or on a background-driven provider.

`listen(endpoint, ListenOptions)` creates a `TcpListener`; `listener.accept()` and `provider.connect()` create `Operation<TcpConnection>` values. An operation starts when consumed by `co_await` or an appropriate runner, and eventually produces a `Completion<T>`. `run()` is a synchronous bridge for one operation, not a general scheduler. `OperationOptions` carries an optional cancellation token and deadline. Deadline expiration is a failure, separate from a cancelled completion; on cooperative providers both are processed during provider progression.

## Connection ownership and partial operations

A `TcpConnection` has exclusive public ownership. `receive(span<byte>)` borrows the writable buffer until terminal completion and returns the actual byte count. A successful zero-byte receive with a nonempty buffer means end of stream. `send(span<const byte>)` borrows immutable bytes until completion and succeeds when the full buffer has been accepted by the socket; a failed send may still have transmitted a prefix. Keep buffers and their owning coroutine state alive until the operation is terminal.

One receive and one send may be active concurrently on a connection. A second operation in the same direction violates the contract. `shutdown_write()` closes only the sending direction. `close()` closes the connection but is not a way to interrupt active I/O: it reports an operation-in-progress error while send or receive remains active. Similarly, retire an outstanding accept before closing its listener, and retire sessions before shutting down their provider. Use explicit `shutdown()` when provider shutdown errors must be observed.

TCP carries bytes rather than messages. It does not preserve application write boundaries; use [HTTP](/docs/domains/http/) or another explicit framing protocol. A listener can continue accepting TCP connections while separate [TLS](/docs/domains/tls/) handshakes progress, provided the application owns and advances each operation. A stalled handshake should consume an application admission slot rather than an unbounded queue.

## Failure boundaries

Bind can fail for an address conflict, permissions, or another operating-system reason; preserve the actual error and endpoint. Connect, receive, send, cancellation, deadline, and peer closure have different meanings. A timeout is not proof of a deadlock, and a TCP EOF is not an authenticated TLS shutdown. The available native network backend and supported families are platform-specific; the 3.0.0 release publishes five native host archives, with operation-specific guarantees described on this page and in [platform support](/docs/platforms/).
