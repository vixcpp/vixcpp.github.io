# Ownership, lifetime and concurrency

`TlsClientConfig` and `TlsServerConfig` are copyable handles to immutable, shared OpenSSL context state. Their option strings are consumed during factory construction. A channel retains the context it needs; changing a certificate file later does not update an existing context or session. A `TlsChannel` is move-only and owns one exclusive TCP transport. Moving the channel transfers the public handle, while started operations retain internal state. A moved-from channel may be destroyed, assigned or closed; do not call `handshake`, `receive`, `send` or `shutdown` on it.

`TlsChannel::create_client` and `create_server` take an rvalue `TcpConnection`. After a successful claim, the original Network connection is unavailable for ordinary send/receive/close. The channel and its started operations own the transport lease until it is retired. The Network provider must outlive them. A failed construction returns an error; do not assume a moved argument remains a usable plaintext connection after attempting a claim.

| Shared object | Supported overlap | Caller responsibility |
| --- | --- | --- |
| One channel | One logical receive and one logical send can be active together after handshake. | Do not overlap two receives or two sends. Check [`operation_conflict`](/docs/reference/tls/errors/operation_conflict/) and coordinate access. |
| Handshake/shutdown | These are exclusive lifecycle phases. | Do not start stream I/O while either phase is active. |
| Input/output spans | Borrowed until terminal completion. | Do not modify send bytes or concurrently access receive storage while an operation may use them. |
| Config handles | Immutable shared context state. | Share handles independently; do not mutate external credential files expecting live sessions to change. |
| Cooperative provider | Progress is owner-thread-affine. | Call through the channel and retire it on the provider's owner thread. |

The OpenSSL driver serializes entries into one session; this does not make arbitrary application state thread-safe. Independent channels can progress separately, subject to provider and OpenSSL resources. The same channel should not be moved or destroyed while another thread calls through its public handle without application synchronization. Completion and provider retirement can occur on different turns; after successful channel shutdown, provider shutdown may briefly return [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) until dependencies retire. Use a bounded cleanup policy and preserve errors. Do not spin forever or destroy a provider with live operations.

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
