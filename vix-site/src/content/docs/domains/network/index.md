# Network

The Network Domain is a general-purpose foundation for communication between IP endpoints. It represents numeric addresses and TCP endpoints, creates listeners and outgoing connections, and transfers bytes through TCP streams. It is independent of any application protocol. The public API does not resolve hostnames or expose UDP datagrams.

Network uses [Standard](/docs/standard/) results, errors, completion, cancellation and deadlines. A [`Provider`](/docs/reference/network/types/provider/) owns the networking engine. It can progress operations on background threads or through explicit cooperative polling. [`Operation<T>`](/docs/reference/network/types/operation/) is a single-consumer asynchronous operation; [`run()`](/docs/reference/network/functions/run/) bridges one operation into synchronous code. Network does not require the Concurrency Domain or a TLS or HTTP target to build and link.

This section describes Network in Vix 3.0.2. Include `<vix/network/Provider.hpp>` for the provider, TCP resources and synchronous runner; `<vix/network/Address.hpp>` declares addresses and endpoints. The API lives in `vix::network`. In a native project, select the Network SDK component through [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Network depends on [Standard](/docs/standard/); it does not require the Concurrency, TLS or HTTP components. TLS and HTTP build higher-level communication on network foundations where their own contracts apply.

A compiler distributing build work, a synchronization tool, a binary-protocol library and a network service can all use these same transport interfaces. Each application chooses its own message format, admission policy and resource limits.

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

- [Getting started](/docs/domains/network/#getting-started) runs a complete loopback exchange.
- [Addresses and endpoints](/docs/domains/network/#addresses-and-endpoints) explains numeric parsing, IPv6 scope and ports.
- [Providers and progress](/docs/domains/network/#providers-and-progress) covers background, cooperative and synchronous execution.
- [Connections and listeners](/docs/domains/network/#connections-and-listeners) traces bind, connect and accept.
- [Client and server](/docs/domains/network/#client-and-server) builds two independent executable targets.
- [Streams and framing](/docs/domains/network/#streams-and-framing) covers transfer counts and application message boundaries.
- [Operation outcomes](/docs/domains/network/#operation-outcomes) separates runner failure from network completion and partial progress.
- [Cancellation and deadlines](/docs/domains/network/#cancellation-and-deadlines) explains termination arbitration and buffer reuse.
- [Ownership and concurrency](/docs/domains/network/#ownership-and-concurrency) defines per-object lifetime and simultaneous operation restrictions.
- [Shutdown and cleanup](/docs/domains/network/#shutdown-and-cleanup) covers half-close, resource release and provider dependencies.
- [Resource limits and long-running programs](/docs/domains/network/#resource-limits) covers backpressure, admission and application policy.
- [Security boundaries](/docs/domains/network/#security) covers untrusted input, exposure and plaintext transport.
- [Platform support](/docs/domains/network/#platform-support) separates source, build and runtime evidence.
- [Troubleshooting](/docs/domains/network/#troubleshooting) maps observed failures to decisions.
- [Guarantees and limitations](/docs/domains/network/#guarantees-and-limitations) summarizes contract boundaries.
- [Guarantees and limitations](/docs/domains/network/#guarantees-and-limitations) summarizes contract boundaries.
- [API reference](/docs/reference/network/) indexes all public declarations and error identities.
