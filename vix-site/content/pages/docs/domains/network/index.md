# Network

The Network Domain owns addresses, endpoints, TCP listeners, connections, and asynchronous operation progression. TCP is a byte stream: one write does not guarantee one matching read. Applications must establish framing in the protocol layer above the transport.

Operations have explicit ownership and completion. A listener admits a connection; an independent TLS handshake can then progress without preventing the listener from accepting another connection. Deadlines and cancellation retire pending work according to the provider's contract. The provider must outlive operations and sessions that still rely on it.

Networking can fail because of DNS, permissions, address conflicts, peer behavior, deadlines, and transport errors. Those conditions should be reported from the available evidence rather than reduced to a generic connection failure. Consult the installed headers and [platform support](/docs/platforms/) for the exact provider qualification.
