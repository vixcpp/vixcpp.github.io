## Resource limits and long-running programs {#resource-limits}

Every listener, connection, pending operation, buffer, queued continuation and provider thread consumes resources. The OS imposes socket and backlog limits; `ListenOptions::backlog` is a request, not an exact queue capacity guarantee. The Network API does not expose a global connection cap, per-peer admission rule, message queue limit, bandwidth quota, retry policy, automatic reconnection or connection pool. An application must bound these according to its workload.

| Resource | What Network controls | What the application must bound |
| --- | --- | --- |
| Listening backlog | Requests a nonzero native backlog through `ListenOptions`. | Accepted sessions and work admitted after accept. |
| Inbound bytes | Writes one receive's result into the supplied span. | Total message size, parsing state and retained data. |
| Outbound bytes | Keeps one send pending until its buffer is accepted locally or it terminalizes otherwise. | Buffer lifetime, number of peers and aggregate queued application work. |
| Connections | RAII handles own their sockets until closure. | Concurrent connection count and idle lifetime. |
| Provider workers | Background mode owns reactor and continuation workers. | Application handler concurrency and blocking code scheduled on those workers. |

When a peer receives slowly, finite socket buffers create backpressure and a send can remain pending. The caller retains its input buffer until completion. When a peer sends faster than the application receives, OS receive buffers eventually fill; the application still needs to manage its own memory and parsing limits. `receive()` writes only into the supplied span, but that does not bound the memory used by an application that accumulates bytes indefinitely. A malformed length prefix can request excessive allocation unless the protocol validates it.

A useful long-running policy includes an admission limit for accepted connections, an upper bound for each application message, deadlines for operations that should not wait indefinitely, and explicit cleanup of terminal operations and idle resources. Cancellation is cooperative with provider progress and does not retract transferred bytes. A retry can repeat side effects at the peer, so any retry policy belongs to the application protocol.

The engine uses native readiness and worker resources. Local successful operations do not establish a universal throughput, latency, memory bound, lock-free property or production qualification. Inspect the platform, compiler and workload for the guarantees your software needs.
