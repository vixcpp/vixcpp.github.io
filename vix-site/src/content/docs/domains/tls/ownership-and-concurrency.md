## Ownership, lifetime and concurrency {#ownership-and-concurrency}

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

### Source code {#ownership-and-concurrency--source-code}

- [TlsChannel.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsChannel.hpp)

### Related documentation {#ownership-and-concurrency--related-documentation}

- [Ownership and concurrency](/docs/domains/network/#ownership-and-concurrency)

### Specifications and external references {#ownership-and-concurrency--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
