# Troubleshooting

TLS operations return Standard `Result` or `Completion` values with runtime `vix.tls` or underlying Network error identities. They do not automatically emit a Vix Toolchain diagnostic. Inspect status before reading a value or error; preserve the identity and context when reporting failure. A failed operation can invalidate the channel, and transport bytes may already have moved.

| Symptom | Security meaning and likely boundary | Response |
| --- | --- | --- |
| Config creation fails | Empty/malformed reference identity, missing trust source, invalid version range, certificate/key load or provider setup failure. | Correct the input or credential material; inspect [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) or [`backend_failure`](/docs/reference/tls/errors/backend_failure/). |
| TCP connects but handshake fails | Network reachability did not establish authenticated TLS. | Inspect [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/), [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/), [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) or transport error. Do not send plaintext. |
| Chain is not trusted | The presented chain cannot be accepted under selected roots. | Verify CA provenance and chain construction; load the intended CA rather than disabling verification. |
| Expected name differs | The certificate does not identify the intended peer under the configured DNS/IP mode. | Correct the reference identity or deploy a certificate for it; SNI alone is not verification. |
| Handshake or stream stalls | Peer, Network provider or TLS protocol is waiting for read/write progress. | Drive cooperative providers, set a relevant deadline, and inspect both peer and transport state. |
| Send is rejected | The per-call plaintext buffer limit, channel phase or overlapping operation may be involved. | Split data at the application layer or coordinate operations; inspect [`resource_limit`](/docs/reference/tls/errors/resource_limit/) and [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/). |
| Read reports `peer_closed` | A TLS `close_notify` was observed. | Complete the application protocol and request graceful local shutdown when appropriate. |
| Read or shutdown reports `peer_truncated` | TCP ended without authenticated TLS closure. | Treat the exchange as incomplete unless an independent application protocol rule proves otherwise. |
| Shutdown does not finish | The peer has not completed its alert exchange. | Use a deadline and choose an explicit abort policy; a local TCP close is not authenticated peer shutdown. |
| Provider shutdown reports `provider_in_use` | TLS or Network dependencies are still retiring. | Observe terminal operations, close channels/listeners, and use a bounded cleanup policy. |

Authentication failures must not be repaired by accepting an unexpected certificate or changing `expected_peer` to match whatever was presented. The [security model](/docs/domains/tls/security-model/) explains what a successful handshake establishes. The [getting-started example](/docs/domains/tls/getting-started/) uses a deliberately scoped local CA and verified DNS identity.

## Source code

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) — client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) — transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) — validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) — handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) — provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/) — identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — provider behavior. Vix exposes only the configuration documented here.
