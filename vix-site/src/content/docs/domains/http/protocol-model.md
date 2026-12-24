## HTTP protocol model {#protocol-model}

An HTTP exchange is a request followed by a response. The request method and target express the client's intent; the response status describes the server's handling. A successful Network send is only a transport event. A successfully parsed response with status 404 or 500 is still an HTTP response value, not a failed Vix operation. Application interpretation of its status and body belongs to the caller.

HTTP messages are structured values; TCP and TLS carry bytes without preserving message boundaries. HTTP/1.1 framing tells the receiver where a message ends. The Vix parser recognizes request and response start lines for HTTP/1.0 and HTTP/1.1, but public serialization requires `Request::version` and `Response::version` to be `HTTP/1.1`, and persistent sessions reject incoming HTTP/1.0 requests. HTTP/2 multiplexing and HTTP/3 over QUIC are not implemented. There is no ALPN selection through the public HTTPS composition.

| Protocol concept | Representation and supported behavior |
| --- | --- |
| Method | `Request::method` is a validated token, including extension tokens. Vix does not execute GET, POST or any other application action. |
| Target | `Request::target` is validated as origin, absolute, authority or asterisk form where appropriate; it is not a route and is not normalized into an application path. |
| Status | `Response::status_code` accepts 100–599 at serialization; a final server response must be at least 200. Informational client responses are consumed up to a finite cap before the final response. |
| Header | `HeaderField` stores a name and value. Names compare case-insensitively for protocol rules; field-specific semantics remain the application's responsibility. |
| Body | `vector<byte>` in buffered messages. Content type does not trigger parsing, decoding, compression or JSON handling. |

HTTP status classes describe the meaning of a *response*, not the outcome of the Vix operation that received it.

| Range | Protocol meaning |
| --- | --- |
| 1xx | Informational response before a final response. |
| 2xx | The peer reports success for the request. |
| 3xx | The peer reports redirection or another action needed to complete the request. |
| 4xx | The peer reports a client-side request condition. |
| 5xx | The peer reports a server-side condition. |

The client exposes a complete final response as `Response` even when its status is in the 4xx or 5xx class. It does not automatically follow a 3xx response. The application must interpret the particular status and method together; these class labels do not replace the individual status definitions in HTTP semantics.

GET and HEAD are defined as safe by HTTP semantics, and GET, HEAD, PUT and DELETE have idempotent method semantics under the specification. These are protocol intentions, not a guarantee that an arbitrary server implementation is side-effect free or that retrying after an interrupted exchange is safe. Vix does not retry requests automatically. A HEAD response omits transmitted body bytes even if the server `Response` stores a selected representation. Statuses 1xx, 204 and 304 have no response body; the server also rejects a nonempty 205 body. `101` protocol upgrade and successful `CONNECT` tunnelling are unsupported transitions in the public exchange model.

The client receives a complete final response or an error. It does not automatically follow redirects, implement an HTTP cache, negotiate content, store cookies, authenticate an `Authorization` field, or interpret an application body. These facilities may be implemented by applications or other libraries using the protocol values, subject to their own contracts.

### Source code {#protocol-model--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#protocol-model--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#protocol-model--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
