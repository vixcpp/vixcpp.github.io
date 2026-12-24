## Framing and resource limits {#framing-and-limits}

HTTP/1.1 framing separates messages carried on a byte stream. The parser supports fixed lengths, chunked transfer coding, and response bodies delimited by a clean transport closure where the operation permits it. The HTTPS client requires explicit response framing and rejects a close-delimited body. A request without a length or transfer coding has no body. A response to HEAD, and responses with 1xx, 204 or 304 status, have no transmitted body. The private parser recognizes a `CONNECT` tunnel transition but the public exchange rejects successful tunnelling; `101` upgrade is also unsupported.

The parser accepts identical comma-separated or repeated `Content-Length` values after decimal validation. Disagreeing values fail. It rejects the combination of any `Content-Length` with `Transfer-Encoding`, unsupported transfer codings, malformed chunk syntax, forbidden trailer fields and ambiguous message boundaries. Incoming HTTP/1.0 `Transfer-Encoding` is rejected. Trailers cannot override framing, authority, authorization or representation metadata. A parse failure retires the affected session rather than treating leftover bytes as a fresh request. This contract matters whenever a connection is reused: one invalid boundary must not silently become another message.

| [`Limits`](/docs/reference/http/types/limits/) field | Default | Scope |
| --- | ---: | --- |
| `request_body_bytes` | 65,536 | Decoded request body; buffered one-shot also has fixed 64 KiB ceiling. |
| `response_body_bytes` | 65,536 | Decoded response body; buffered one-shot also has fixed 64 KiB ceiling. |
| `start_line_bytes` | 8,192 | One start line. |
| `header_bytes` / `header_fields` | 32,768 / 100 | Header section size and count. |
| `trailer_bytes` / `trailer_fields` | 8,192 / 32 | Trailer section size and count. |
| `total_decoded_message_bytes` | 131,072 | Parsed syntax plus decoded content for one message. |
| `serialized_message_bytes` | 131,072 | One serialized message; one-shot output also has fixed 128 KiB ceiling. |

These budgets are not a single process-wide allocation ceiling. The parser also has internal limits on chunk lines, metadata and staging. A smaller public limit tightens acceptance; raising a body or wire limit does not raise the fixed one-shot buffered ceiling. Streaming can process body data incrementally, subject to configured totals and its per-call 16 KiB chunk bound. A complete buffered `Request` or `Response` still consumes body memory in addition to parser and transport storage. Concurrent sessions multiply resource use.

Set limits before preparing an operation. This fragment allows a smaller request body while retaining the other defaults. `ExchangeOptions` is copied into the prepared client exchange, so a later change to `options` does not change that operation's budget.

```cpp
vix::http::ExchangeOptions options{};
options.limits.request_body_bytes = 8 * 1024;

auto prepared = vix::http::exchange(provider, endpoint, request, options);
if (!prepared)
{
    // Inspect prepared.error(); validation may reject the request here.
}
```

The 8 KiB limit applies to decoded request content, not to the entire wire message or all memory held by the process. An outgoing body already larger than this limit is rejected during preparation; an incoming body is checked as parsing progresses. Use the returned error and retire an invalid exchange rather than trying to infer a safe boundary from remaining transport bytes.

Outgoing one-shot serialization generates `Content-Length` and `Connection: close`, validates the complete head and body size before returning the operation, and rejects invalid fields without sending any bytes. Persistent `begin_response()` uses `Content-Length` when a body length is supplied and chunked framing when it is absent, except where status/HEAD rules require no body. If a declared fixed-length stream ends early, `finish_response()` fails and retires the session. If a write would exceed the declared length or configured body budget, it fails; a response already partly sent cannot be replaced with a new status.

### Source code {#framing-and-limits--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#framing-and-limits--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#framing-and-limits--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
