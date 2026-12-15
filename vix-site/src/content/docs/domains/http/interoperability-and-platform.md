# Interoperability and platform support

Vix serializes HTTP/1.1 on an ordinary TCP stream. Local loopback checks used the native Vix server with `curl --http1.1` and a Vix client with a small independent socket peer; both exchanged a fixed-length `200 OK` response. The HTTPS variant also completed exchanges with a CA-verifying `curl` client and an independent Python TLS server using the same disposable certificate. This establishes ordinary wire interoperability for those cases, not every method, field or intermediary behavior. The source's focused parser, public API and TLS composition tests passed on the audited Linux x86-64 environment.

The public parser accepts some HTTP/1.0 messages but public writers and persistent sessions use HTTP/1.1. HTTP/2 and HTTP/3 framing, multiplexing and QUIC are unsupported. The separate HTTPS integration depends on the supported TLS component and its OpenSSL provider; HTTP-only construction does not link TLS. Native manifests select `HTTP` for plaintext protocol capabilities or `HTTPS` for the TLS composition. External CMake consumers use the retained component identifiers `HTTPExperimental` and `HTTPSTLSExperimental` where those packages are installed.

The source build gate permits the HTTP component on Linux, macOS and Windows when Network is available. Only Linux x86-64 was executed for this documentation review. Source availability and compilation branches do not establish equivalent runtime behavior, trust stores, network scheduling or security qualification elsewhere. Android and WASI are excluded by the current HTTP build gate. Follow the [Network platform contract](/docs/domains/network/platform-support/) and [TLS provider support](/docs/domains/tls/provider-and-platform/) for their separate boundaries.

An HTTP message object is portable C++ data, but its communication depends on Network's actual platform backend. Plain HTTP is not encrypted. An HTTPS program must have the appropriate OpenSSL runtime libraries and trust configuration after deployment, and the application should test them in its target environment.

## Source code

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp) — HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) — wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp) — serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp) — authenticated transport composition.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/framing-and-limits/)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/security-model/)
- [Standard results and errors](/docs/standard/results-errors/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/) — methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/) — wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/) — caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/) — request-target background.
