# Security boundaries

A TCP connection exchanges plaintext bytes. It does not authenticate the peer or encrypt traffic. A successful connect proves transport establishment to the selected endpoint at that moment, not the identity or health of a remote application. Cryptographic confidentiality and authentication require a separate supported secure transport, such as the [TLS Domain](/docs/domains/tls/), with its own configuration and validation contract. Network remains usable independently of TLS.

Treat received bytes as untrusted. Validate framing, lengths, character encoding and application semantics before using data to allocate resources or make decisions. Bound connection count and parsing state. A wildcard listener can expose a port on more interfaces than a loopback listener; select a local bind address deliberately. Operating-system firewall and permission policy remain outside the Network API.

Loopback limits communication to the local host, but it does not authenticate another local process. If an application requires peer identity, choose an appropriate authenticated protocol and verify its configured identity. If it requires isolation from other local users or processes, arrange that through the operating system and the deployment environment.

The Domain does not sandbox remote peers or provide certificate validation, credentials, authorization, rate limiting or application protocol safety. An endpoint is a numeric address and port, not an authenticated identity. A local write accepted by the socket is not cryptographic integrity or proof of remote processing.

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
