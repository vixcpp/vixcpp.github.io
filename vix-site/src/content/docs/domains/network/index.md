# Network

The Network Domain is a general-purpose foundation for communication between IP endpoints. It represents numeric addresses and TCP endpoints, creates listeners and outgoing connections, and transfers bytes through TCP streams. It is independent of any application protocol. The public API does not resolve hostnames or expose UDP datagrams.

Network uses [Standard](/docs/standard/) results, errors, completion, cancellation and deadlines. A [`Provider`](/docs/reference/network/types/provider/) owns the networking engine. It can progress operations on background threads or through explicit cooperative polling. [`Operation<T>`](/docs/reference/network/types/operation/) is a single-consumer asynchronous operation; [`run()`](/docs/reference/network/functions/run/) bridges one operation into synchronous code. Network does not require the Concurrency Domain or a TLS or HTTP target to build and link.

This documentation audits source revision [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network). Complete examples were run with installed `vix 3.0.0-dev.127227c` on Linux x86-64. Source availability on another platform does not establish the same runtime validation there.

## The communication model

```text
Address + port -> Endpoint
                    |
Provider.listen() -> TcpListener --accept()--> TcpConnection
Provider.connect() --------------------------> TcpConnection
                                               | send()/receive()
                                               v
                                          ordered byte stream
```

An [`Address`](/docs/reference/network/types/address/) and [`Endpoint`](/docs/reference/network/types/endpoint/) are values, not sockets. `listen()` binds a local endpoint; port zero requests a port from the operating system. `connect()` targets a nonzero remote port. `accept()` transfers each accepted connection to its caller. Once connected, TCP orders bytes within a direction but does not preserve application message boundaries.

A successful `send()` completion means the entire supplied buffer was accepted by the local socket. It does not establish that the remote application received or processed those bytes. A successful `receive()` can return fewer bytes than requested. With a nonempty buffer, zero means end of stream in the receiving direction. Cancellation, timeout, closure and transport failure remain distinct outcomes.

## Read the contracts

- [Getting started](/docs/domains/network/getting-started/) runs a complete loopback exchange.
- [Addresses and endpoints](/docs/domains/network/addresses-and-endpoints/) explains numeric parsing, IPv6 scope and ports.
- [Providers and progress](/docs/domains/network/providers-and-progress/) covers background, cooperative and synchronous execution.
- [Connections and listeners](/docs/domains/network/connections-and-listeners/) traces bind, connect and accept.
- [Streams and framing](/docs/domains/network/streams-and-framing/) covers transfer counts and application message boundaries.
- [Operation outcomes](/docs/domains/network/operation-outcomes/) separates runner failure from network completion and partial progress.
- [Cancellation and deadlines](/docs/domains/network/cancellation-and-deadlines/) explains termination arbitration and buffer reuse.
- [Ownership and concurrency](/docs/domains/network/ownership-and-concurrency/) defines per-object lifetime and simultaneous operation restrictions.
- [Shutdown and cleanup](/docs/domains/network/shutdown-and-cleanup/) covers half-close, resource release and provider dependencies.
- [Resource limits and long-running programs](/docs/domains/network/resource-limits/) covers backpressure, admission and application policy.
- [Security boundaries](/docs/domains/network/security/) covers untrusted input, exposure and plaintext transport.
- [Platform support](/docs/domains/network/platform-support/) separates source, build and runtime evidence.
- [Troubleshooting](/docs/domains/network/troubleshooting/) maps observed failures to decisions.
- [API reference](/docs/reference/network/) indexes all public declarations and error identities.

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
