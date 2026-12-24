## Messages, headers and targets {#messages-and-headers}

[`Request`](/docs/reference/http/types/request/) and [`Response`](/docs/reference/http/types/response/) own their strings, header vectors, body bytes and trailer vectors. They are ordinary mutable C++ values. Construction only establishes their defaults; it does not validate every field. Client `exchange()` and server `send_response()` validate and snapshot the supplied value before returning the lazy operation. A caller may then edit or destroy the original. Received values own their parsed data. Ordinary vector and string invalidation rules apply to references into their members.

`Request` defaults to `GET / HTTP/1.1`; `Response` defaults to `HTTP/1.1 200 OK`. For HTTP/1.1 outgoing requests the caller supplies exactly one syntactically valid `Host` field. Vix does not derive it from the numeric Network endpoint. A `Host` value is protocol metadata, not TLS identity verification. The serializer rejects caller-supplied `Content-Length`, `Transfer-Encoding` and `Connection` on one-shot messages because it generates framing and connection control itself. Outgoing trailers through the buffered request/response API are unsupported, while received chunked trailers are returned as owned fields.

A request can be assembled without opening a connection. Its body is an owned byte vector, and adding a `Content-Type` field describes those bytes without parsing them:

```cpp
vix::http::Request request{};
request.method = "POST";
request.target = "/sample";
request.headers.push_back({"Host", "peer.example"});
request.headers.push_back({"Content-Type", "text/plain; charset=utf-8"});
request.body = {std::byte{'O'}, std::byte{'K'}};
```

The request contains two body bytes. `exchange()` validates and snapshots this value before returning an operation. The caller may then reuse the original `request`; it must still keep the returned operation and its execution resources alive until completion. A constructed `Request` is not evidence that any bytes were sent.

Field names must be valid HTTP tokens. Values reject line breaks and forbidden controls; the parser trims optional leading/trailing whitespace and rejects obsolete folded request lines. It can unfold an obsolete folded response field into one value for compatibility, which must not be treated as an application-level trust decision. Duplicate fields remain present in the vector, but framing fields receive special validation: duplicate `Host` is rejected, repeated `Content-Length` values must agree, and conflicting `Content-Length` with `Transfer-Encoding` is rejected. Header names are case-insensitive for these checks; generic vector lookup and replacement helpers are not part of the public API. The application must interpret each field according to its own HTTP semantics; repeated fields are not universally comma-combinable.

The target is not a full URI parser or routing interface. Origin-form paths such as `/sample`, absolute-form HTTP(S) URIs, `OPTIONS *`, and authority-form for `CONNECT` are syntactically recognized. Absolute-form requests must have an authority consistent with `Host`; unsupported schemes and userinfo are rejected by serialization. Percent escapes are checked for syntax but are not decoded or normalized for an application. A request can be protocol-valid yet name a resource the application refuses to serve.

A body is bytes; text encoding and content interpretation belong to the application. The full buffered body must fit the operation's limits and the one-shot implementation ceiling. A `Content-Type` field does not cause automatic content decoding. Treat received headers and bodies as untrusted input, validate their meaning, and avoid logging sensitive fields such as credentials or cookies.

### Source code {#messages-and-headers--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#messages-and-headers--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#messages-and-headers--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
