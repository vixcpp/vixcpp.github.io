## Network guarantees and limitations {#guarantees-and-limitations}

Network in Vix 3.0.2 provides numeric IPv4 and IPv6 address values, TCP listeners and connections, and single-consumer operations progressed by a provider. The [API reference](/docs/reference/network/) specifies individual declarations. This page gathers boundaries that matter when designing a protocol or long-lived service.

### Transport and application responsibilities {#guarantees-and-limitations--transport-and-application-responsibilities}

| Network provides | The application supplies |
| --- | --- |
| Ordered bytes within each direction of an established TCP connection. | Message framing, encoding, size checks and protocol validation. |
| An operation completion for each started send or receive. | Recovery rules when a failed send may have transferred a prefix. |
| A successful send when its entire buffer is accepted locally. | Confirmation of remote receipt or processing, if needed. |
| A listener backlog request. | Admission, active-connection limits and handler capacity. |
| Cancellation tokens and deadlines on operations. | Progression and observation of the terminal result before releasing buffers. |

A successful nonempty [`receive()`](/docs/reference/network/types/tcpconnection/#receive) returning zero reports EOF in that direction. A zero result for an empty buffer does not. Neither a short read nor one successful send defines a message boundary. [Streams and framing](/docs/domains/network/#streams-and-framing) develops bounded parsing.

### Execution and resources {#guarantees-and-limitations--execution-and-resources}

[`Provider::create()`](/docs/reference/network/types/provider/#create) progresses operations in the background. A provider created with [`create_cooperative()`](/docs/reference/network/types/provider/#create-cooperative) requires owner-thread calls to [`poll()`](/docs/reference/network/types/provider/#poll), or a supported cooperative `run()` call. Without progression, pending I/O, cancellation and deadlines remain unobserved. [`run()`](/docs/reference/network/functions/run/) blocks and may reject reentrant execution. An [`Operation<T>`](/docs/reference/network/types/operation/) has one consumer; a started, incomplete awaiter must remain alive. See [ownership and concurrency](/docs/domains/network/#ownership-and-concurrency).

One send and one receive may be active on a connection. A second simultaneous operation in the same direction violates the contract. One accept may be active on a listener. A cooperative provider and its resources have owner-thread affinity. These rules do not make arbitrary access to shared application state thread-safe. Borrowed send and receive buffers remain valid through terminal completion.

### Scope {#guarantees-and-limitations--scope}

Network does not expose DNS resolution, UDP datagrams, automatic message framing, peer authentication, encryption, a general scheduler, a connection pool or an application-level backpressure policy. [TLS](/docs/domains/tls/) addresses secure transport where applicable; application authentication and protocol validation still need their own design. [`shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) ends only local sending; [`close()`](/docs/reference/network/types/tcpconnection/#close) releases the connection resource. Neither call proves remote processing or durable storage. See [shutdown and cleanup](/docs/domains/network/#shutdown-and-cleanup).

Native socket, memory, thread and timing limits depend on the platform and workload. Network does not promise a universal connection count, latency, memory bound or exact deadline wake-up time. See [resource limits](/docs/domains/network/#resource-limits) and [platform support](/docs/domains/network/#platform-support). Error identities belong to `vix.network` and are listed in the [error reference](/docs/reference/network/errors/); a native condition may be classified differently by different providers.
