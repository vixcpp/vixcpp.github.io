# Domains

A Domain applies Standard concepts to a specific system capability. Files, Process, Network, Concurrency, TLS, and HTTP are integrated Vix.cpp Domains. Integration says where a capability belongs in the platform; it does not assert that every operation has been qualified on every host or under every workload.

- [Files](/docs/domains/files/) works with paths, bounded reads and writes, and metadata.
- [Process](/docs/domains/process/) launches and observes native child processes.
- [Network](/docs/domains/network/) owns TCP connections, listeners, and asynchronous operations.
- [Concurrency](/docs/domains/concurrency/) provides bounded execution and coordination.
- [TLS](/docs/domains/tls/) composes authenticated channels over Network.
- [HTTP](/docs/domains/http/) owns HTTP/1.1 parsing, framing, and exchanges.

Applications choose the capabilities they use. A plain C++ or HTTP-only application should not gain unrelated TLS runtime requirements merely because TLS is in the SDK. Platform and runtime-library limits remain explicit in [platform support](/docs/platforms/).
