## HTTPS and security boundaries {#https-and-security}

HTTPS is HTTP/1.1 carried over a TLS session. `https_exchange()` requires an explicit `TlsClientConfig`; that configuration must have the intended expected peer identity and a trusted CA source. Network reaches an endpoint, TLS authenticates the server and protects bytes, then HTTP exchanges messages. A TCP connection or `Host` field alone does not authenticate a peer. A failed TLS handshake is terminal and never falls back to plaintext HTTP.

The client supplies a reference identity independently of the TCP address and HTTP `Host` field. For a local certificate whose Subject Alternative Name is `peer.example`, the configuration can add its disposable test CA without changing the machine trust store:

```cpp
vix::tls::TlsClientOptions tls_options{};
tls_options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
tls_options.ca_file = "local-ca.pem";

auto config = vix::tls::TlsClientConfig::create(tls_options);
if (!config)
{
    // Handle trust or configuration failure before preparing HTTP.
}
```

The CA file must come from a source the application trusts. This fragment configures trust; it does not start a connection or prove that a future peer has been authenticated. Authentication is established only after a successful handshake against the expected identity. See [Configuration and trust](/docs/domains/tls/#configuration-and-trust) for the precise TLS policy.

`https_accept()` performs TCP admission and server-side TLS handshake before returning a one-request `HttpsServerSession`. `https_handshake()` instead takes an already accepted `TcpConnection` belonging to the same provider. Successful preparation transfers ownership; preparation failure leaves the connection with the caller. `https_handshake_persistent()` produces a serial persistent HTTP session over authenticated TLS. Server-side TLS proves the server's certificate/key possession to a verifying client; this public TLS configuration does not authenticate clients. HTTP `Authorization` is only a field value until the application validates it and decides permissions.

```text
client: endpoint -> TCP -> TLS chain and expected identity -> HTTP request/response
server: listener -> TCP accept -> TLS handshake -> HTTP request/response
```

A successful HTTPS exchange can provide confidentiality and record integrity under the configured TLS policy, but it does not validate application data, authorize requests, prevent sensitive logging, or prove that a remote application completed a transaction. TLS shutdown and HTTP message completion are separate boundaries. Unexpected TCP closure before a complete framed response invalidates the exchange. After a complete framed response, the HTTPS client can still return that response when the peer closes or resets transport during TLS shutdown; this does not prove reciprocal authenticated closure. Follow the [TLS shutdown contract](/docs/domains/tls/#shutdown-and-truncation) when deciding whether secure communication completed cleanly.

The HTTP-only component links Network and Standard and can be built without OpenSSL. The installed native SDK names the components `HTTP` and `HTTPS`; the latter composes the retained CMake components `HTTPSTLSExperimental`, `TLSExperimental` and OpenSSL. Only a target selecting HTTPS incurs that dependency. The public API does not expose ALPN selection, HTTP/2 or HTTP/3, and no certificate bypass is supplied to HTTP. Do not weaken TLS verification to make an HTTP request succeed.

### Source code {#https-and-security--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#https-and-security--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#https-and-security--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
