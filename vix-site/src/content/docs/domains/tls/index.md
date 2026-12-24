# TLS

The TLS Domain adds authenticated, encrypted communication to a Vix [Network](/docs/domains/network/) TCP stream. It is a general-purpose secure transport, independent of any application protocol. Network establishes the byte-stream connection; TLS authenticates and protects data exchanged over that connection. Application authorization, message framing, input validation and protection of decrypted data remain with the application.

A [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) requires an expected DNS or IP identity and a trust source. A [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) loads a certificate chain and matching private key. A [`TlsChannel`](/docs/reference/tls/types/tlschannel/) takes exclusive ownership of an established TCP connection. Its explicit asynchronous `handshake()` must complete successfully before `send()` or `receive()` can expose application data. There is no public switch to disable client certificate-chain or expected-identity verification.

TLS is independent of HTTP and Concurrency. It builds on [Network](/docs/domains/network/) for TCP and operation progress, [Standard](/docs/standard/) for results, cancellation and deadlines, and OpenSSL for TLS protocol and cryptography. The public headers are `<vix/tls/TlsConfig.hpp>`, `<vix/tls/TlsChannel.hpp>` and `<vix/tls/Errors.hpp>` in namespace `vix::tls`.

## Communication and trust

```text
Application protocol
        |
       TLS
        |
   Network TCP
        |
        OS
```

The client verifies the certificate chain through OpenSSL and checks the reference identity separately from SNI. The server demonstrates possession of its configured private key during the handshake. The public server configuration does not request or verify client certificates, so a successful server-side handshake does not authenticate the client. TLS 1.2 and 1.3 are the exposed version bounds; negotiation also depends on the peer and provider.

## Public types

| Type | Role |
| --- | --- |
| [`PeerIdentity`](/docs/reference/tls/types/peeridentity/) | DNS or IP reference identity expected by a client. |
| [`TlsClientOptions`](/docs/reference/tls/types/tlsclientoptions/) and [`TlsClientConfig`](/docs/reference/tls/types/tlsclientconfig/) | Client trust, identity and protocol policy; validated configuration. |
| [`TlsServerOptions`](/docs/reference/tls/types/tlsserveroptions/) and [`TlsServerConfig`](/docs/reference/tls/types/tlsserverconfig/) | Server certificate, key and protocol policy; validated configuration. |
| [`TlsChannel`](/docs/reference/tls/types/tlschannel/) | Exclusive secure stream over one TCP connection. |

Create a configuration, connect or accept with Network, transfer the TCP connection to a channel, drive and inspect [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake), then exchange application bytes. Finish with authenticated [`shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) when the protocol requires it or abort with [`close()`](/docs/reference/tls/types/tlschannel/#close). No application plaintext is available before a successful handshake. A successful send does not prove peer processing.

The API has no public client-certificate authentication, ALPN, revocation-policy configuration or DNS resolver. Applications must frame messages, authorize peers, bound connections and buffers, and protect decrypted data. See [guarantees and limitations](/docs/domains/tls/guarantees-and-limitations/) before adopting the domain.

## Read the contracts

- [Getting started](/docs/domains/tls/getting-started/) builds a two-process loopback exchange with a disposable CA.
- [Security model](/docs/domains/tls/security-model/) separates confidentiality, integrity, authentication and application authorization.
- [Configuration and trust](/docs/domains/tls/configuration-and-trust/) documents defaults, root selection, protocol versions and provider policy.
- [Certificates and identity](/docs/domains/tls/certificates-and-identity/) explains chain and expected-identity checks.
- [Peer identity and SNI](/docs/domains/tls/peer-identity-and-sni/) separates routing, authentication and certificate selection.
- [Handshake and lifecycle](/docs/domains/tls/handshake-and-lifecycle/) traces the transition from TCP to authenticated application data.
- [Secure streams](/docs/domains/tls/secure-streams/) covers borrowing, transfer boundaries, buffering and partial progress.
- [Message framing](/docs/domains/tls/message-framing/) builds complete application messages over partial reads.
- [Resources and performance](/docs/domains/tls/resources-and-performance/) separates per-operation limits from application-wide budgets.
- [Cancellation and deadlines](/docs/domains/tls/cancellation-and-deadlines/) explains interrupted operations and session reuse.
- [Interruption and recovery](/docs/domains/tls/interruption-and-recovery/) compares recovery decisions by operation and protocol phase.
- [Shutdown and truncation](/docs/domains/tls/shutdown-and-truncation/) distinguishes `close_notify` from TCP EOF.
- [Ownership and concurrency](/docs/domains/tls/ownership-and-concurrency/) documents transport transfer, simultaneous operations and cleanup.
- [Provider and platform support](/docs/domains/tls/provider-and-platform/) covers OpenSSL, SDK linking and validation limits.
- [Production considerations](/docs/domains/tls/production-considerations/) covers trust lifecycle and resource policy.
- [Guarantees and limitations](/docs/domains/tls/guarantees-and-limitations/) summarizes the public boundary before adoption.
- [Troubleshooting](/docs/domains/tls/troubleshooting/) maps failures to their security meaning.
- [API reference](/docs/reference/tls/) indexes every explicit public declaration and error identity.

## Source code

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsChannel.hpp)

## Related documentation

- [Tls](/docs/reference/tls/)

## Specifications and external references

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
