## Interoperability and platform support {#interoperability-and-platform}

Vix serializes HTTP/1.1 on an ordinary TCP stream. On Linux x86-64, ordinary fixed-length loopback exchanges succeeded between a Vix server and `curl --http1.1`, and between a Vix client and an independent HTTP/1.1 peer. The HTTPS variant also completed authenticated local exchanges with an independent TLS peer. These observations establish interoperability for the exercised exchanges, not every method, field, intermediary or platform.

The public parser accepts some HTTP/1.0 messages but public writers and persistent sessions use HTTP/1.1. HTTP/2 and HTTP/3 framing, multiplexing and QUIC are unsupported. The separate HTTPS integration depends on the supported TLS component and its OpenSSL provider; HTTP-only construction does not link TLS. Native manifests select `HTTP` for plaintext protocol capabilities or `HTTPS` for the TLS composition. External CMake consumers use the retained component identifiers `HTTPExperimental` and `HTTPSTLSExperimental` where those packages are installed.

The source build gate permits the HTTP component on Linux, macOS and Windows when Network is available. Only Linux x86-64 was executed for this documentation review. Source availability and compilation branches do not establish equivalent runtime behavior, trust stores, network scheduling or security qualification elsewhere. Android and WASI are excluded by the current HTTP build gate. Follow the [Network platform contract](/docs/domains/network/#platform-support) and [TLS provider support](/docs/domains/tls/#provider-and-platform) for their separate boundaries.

An HTTP message object is portable C++ data, but its communication depends on Network's actual platform backend. Plain HTTP is not encrypted. An HTTPS program must have the appropriate OpenSSL runtime libraries and trust configuration after deployment, and the application should test them in its target environment.

### Source code {#interoperability-and-platform--source-code}

- [HTTP build configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/CMakeLists.txt) selects supported targets and component dependencies.
- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#interoperability-and-platform--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#interoperability-and-platform--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
