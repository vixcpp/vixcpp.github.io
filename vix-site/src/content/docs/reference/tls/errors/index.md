# TLS error identities

`<vix/tls/Errors.hpp>` declares the runtime error identities used by TLS configuration, channel creation, and channel operations. An identity classifies a failure; the accompanying [`vix::Error`](/docs/reference/standard/types/error/) carries a message. Cancellation is a separate [`Completion`](/docs/reference/standard/types/completion/) state. A deadline can instead surface the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity.

| Identity | Reported condition |
| --- | --- |
| [`authentication_failed`](/docs/reference/tls/errors/authentication_failed/) | Certificate verification failed for a reason other than a classified reference identity mismatch. |
| [`peer_identity_mismatch`](/docs/reference/tls/errors/peer_identity_mismatch/) | The peer certificate did not match the expected DNS name or IP address. |
| [`protocol_failure`](/docs/reference/tls/errors/protocol_failure/) | The provider classified a TLS protocol failure. |
| [`peer_truncated`](/docs/reference/tls/errors/peer_truncated/) | The underlying transport ended during a handshake or before a required close notification. |
| [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/) | A requested TLS operation conflicts with an active operation or lifecycle phase. |
| [`resource_limit`](/docs/reference/tls/errors/resource_limit/) | A TLS allocation or bounded buffer requirement could not be satisfied. |
| [`channel_closed`](/docs/reference/tls/errors/channel_closed/) | The channel or its transport is unavailable for the requested operation. |
| [`peer_closed`](/docs/reference/tls/errors/peer_closed/) | The peer's TLS close notification has been observed. |
| [`backend_failure`](/docs/reference/tls/errors/backend_failure/) | The provider or TLS integration failed without a narrower classification. |
| [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/) | Configuration or credential material was rejected. |
| [`transport_failure`](/docs/reference/tls/errors/transport_failure/) | A claimed Network transport could not be attached to TLS. |

Check [`Completion::status()`](/docs/reference/standard/types/completion/) before inspecting its error; accessing `error()` outside `Failure` violates its contract. Do not infer that a TLS error ended the underlying TCP connection or completed protocol shutdown unless the affected operation's contract establishes that result.

## Source code

- [Errors.hpp, lines 5–19](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/Errors.hpp#L5-L19) declares the identities.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) reports configuration failures.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) classifies provider outcomes.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) reports operation and transport failures.

## Related documentation

- [TLS failures and troubleshooting](/docs/domains/tls/troubleshooting/)
- [TLS API reference](/docs/reference/tls/)
- [Standard results and errors](/docs/standard/results-errors/)
