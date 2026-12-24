## Security boundaries {#security}

A TCP connection exchanges plaintext bytes. It does not authenticate the peer or encrypt traffic. A successful connect proves transport establishment to the selected endpoint at that moment, not the identity or health of a remote application. Cryptographic confidentiality and authentication require a separate supported secure transport, such as the [TLS Domain](/docs/domains/tls/), with its own configuration and validation contract. Network remains usable independently of TLS.

Treat received bytes as untrusted. Validate framing, lengths, character encoding and application semantics before using data to allocate resources or make decisions. Bound connection count and parsing state. A wildcard listener can expose a port on more interfaces than a loopback listener; select a local bind address deliberately. Operating-system firewall and permission policy remain outside the Network API.

Loopback limits communication to the local host, but it does not authenticate another local process. If an application requires peer identity, choose an appropriate authenticated protocol and verify its configured identity. If it requires isolation from other local users or processes, arrange that through the operating system and the deployment environment.

The Domain does not sandbox remote peers or provide certificate validation, credentials, authorization, rate limiting or application protocol safety. An endpoint is a numeric address and port, not an authenticated identity. A local write accepted by the socket is not cryptographic integrity or proof of remote processing.

### Limit exposure and untrusted work {#security--limit-exposure-and-untrusted-work}

For local discovery programs, bind to [`127.0.0.1`](/docs/domains/network/#addresses-and-endpoints) or `::1`. A wildcard bind (`0.0.0.0` or `::`) may accept connections through other interfaces. Neither choice authenticates peers. Before deploying a public listener, establish who may connect, how the application authenticates them, and how many concurrent sessions and bytes each peer may consume.

A length field supplied by a peer is untrusted even if the TCP transfer itself succeeded. Validate its representation and maximum before allocating a payload. Cap incomplete-frame memory and idle time; a slow peer can keep a connection and borrowed buffer occupied. Set operation deadlines where waiting indefinitely is unacceptable, while remembering that an elapsed deadline requires provider progress and cannot undo bytes already sent. Never log received binary data as trusted text without an encoding and escaping policy.

Network has no sandbox or automatic per-peer rate limiter. Operating-system firewall rules, process privileges, network namespaces and application authentication belong to deployment and higher layers. [Resource limits](/docs/domains/network/#resource-limits) and [framing](/docs/domains/network/#streams-and-framing) describe the controls the application can implement with these interfaces.
