## Troubleshooting {#troubleshooting}

TLS operations return Standard `Result` or `Completion` values with runtime `vix.tls` or underlying Network error identities. They do not automatically emit a Vix Toolchain diagnostic. Inspect status before reading a value or error; preserve the identity and context when reporting failure. A failed operation can invalidate the channel, and transport bytes may already have moved.

| Symptom | Security meaning and likely boundary | Response |
| --- | --- | --- |
| Config creation fails | Empty/malformed reference identity, missing trust source, invalid version range, certificate/key load or provider setup failure. | Correct the input or credential material; inspect [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) or [`backend_failure`](/docs/reference/tls/errors/backend_failure/). |
| CA file cannot be loaded | The path, PEM encoding or provider trust configuration is invalid. | Check the configured path and file contents locally; keep verification enabled. Configuration fails before a peer is authenticated. |
| Certificate expired or not yet valid | Certificate path verification rejects the chain under the host clock. | Verify the host clock and certificate validity interval; renew the credential at its issuer. Do not change the clock to force acceptance. |
| Server key does not match its certificate | The server credential cannot be used as configured. | Deploy a matching PEM key and leaf certificate as one controlled rotation; inspect [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). |
| TCP connects but handshake fails | Network reachability did not establish authenticated TLS. | Inspect [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/), [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/), [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) or transport error. Do not send plaintext. |
| Chain is not trusted | The presented chain cannot be accepted under selected roots. | Verify CA provenance and chain construction; load the intended CA rather than disabling verification. |
| Expected name differs | The certificate does not identify the intended peer under the configured DNS/IP mode. | Correct the reference identity or deploy a certificate for it; SNI alone is not verification. |
| Handshake or stream stalls | Peer, Network provider or TLS protocol is waiting for read/write progress. | Drive cooperative providers, set a relevant deadline, and inspect both peer and transport state. |
| Send is rejected | The per-call plaintext buffer limit, channel phase or overlapping operation may be involved. | Split data at the application layer or coordinate operations; inspect [`resource_limit`](/docs/reference/tls/errors/resource_limit/) and [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). |
| A receive returns fewer bytes than requested | The protected stream supplies available plaintext, not whole application messages. | Accumulate a bounded frame until its completion rule is met; see [message framing](/docs/domains/tls/#message-framing). |
| A wait is cancelled or reaches its deadline | The provider reports a terminal outcome; some transport or application bytes may already have moved. | Observe the completion, retain borrowed buffers until then and apply the [interruption policy](/docs/domains/tls/#interruption-and-recovery). |
| Read reports `peer_closed` | A TLS `close_notify` was observed. | Complete the application protocol and request graceful local shutdown when appropriate. |
| Read or shutdown reports `peer_truncated` | TCP ended without authenticated TLS closure. | Treat the exchange as incomplete unless an independent application protocol rule proves otherwise. |
| Shutdown does not finish | The peer has not completed its alert exchange. | Use a deadline and choose an explicit abort policy; a local TCP close is not authenticated peer shutdown. |
| Provider shutdown reports `provider_in_use` | TLS or Network dependencies are still retiring. | Observe terminal operations, close channels/listeners, and use a bounded cleanup policy. |

Authentication failures must not be repaired by accepting an unexpected certificate or changing `expected_peer` to match whatever was presented. The [security model](/docs/domains/tls/#security-model) explains what a successful handshake establishes. The [getting-started example](/docs/domains/tls/#getting-started) uses a deliberately scoped local CA and verified DNS identity.

### Diagnose by phase {#troubleshooting--diagnose-by-phase}

First identify the operation that failed. A synchronous [`TlsClientConfig::create()`](/docs/reference/tls/types/tlsclientconfig/#create) or [`TlsServerConfig::create()`](/docs/reference/tls/types/tlsserverconfig/#create) failure concerns local settings or credentials. A TCP connection failure belongs to Network. A channel-creation failure may concern transport ownership or provider state. A handshake failure can be authentication, identity, negotiation, transport or executor progress. Only after handshake success should stream I/O or shutdown be investigated.

Inspect the actual [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) and error identity at each stage, then consult the exact [TLS error reference](/docs/reference/tls/errors/) or [Network error reference](/docs/reference/network/errors/). A `Cancelled` completion is not automatically a TLS Error. A deadline outcome is not evidence that TLS rejected a certificate. Preserve the original error and its context when crossing application layers; redacting sensitive material from public logs remains the application's responsibility.

For a reproducible local identity failure, run the [getting-started fixture](/docs/domains/tls/#getting-started) with its correct CA but supply a different expected DNS name to the sender. The documented sender prints `handshake rejected: peer identity mismatch` and does not send application plaintext. Restore the intended identity only after confirming the certificate and deployment configuration. For an untrusted-chain check, use a *separately generated* CA as the client's sole `ca_file` in an isolated copy of that fixture; the handshake must be rejected, but the precise provider diagnostic may vary. Do not replace a production trust file to conduct this test.

### Source code {#troubleshooting--source-code}

- [Errors.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp)

### Related documentation {#troubleshooting--related-documentation}

- [Errors](/docs/reference/tls/errors/)

### Specifications and external references {#troubleshooting--specifications-and-external-references}

- [RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
