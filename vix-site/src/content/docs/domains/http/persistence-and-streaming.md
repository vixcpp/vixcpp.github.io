## Persistence and streaming {#persistence-and-streaming}

[`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) admits one TCP connection into a serial `PersistentServerSession`. `https_handshake_persistent()` creates the same public session type over a TLS channel after a separately accepted TCP connection and server-side handshake. One complete request precedes one response; only after the response completes may another request begin. Received bytes beyond the current message remain staged for the next message. The implementation can therefore handle a peer that sent later request bytes in the same TCP read, but it does not execute or respond to requests in parallel or out of order.

The buffered path is `receive_request()` then `send_response()`. The streaming path is `receive_request_head()`, repeated `read_request_body()` until `StreamBodyChunk::end`, then `begin_response()`, repeated `write_response_body()`, and `finish_response()`. Do not start a response while the request body is incomplete. The streaming read borrows a nonempty caller buffer through terminal completion and writes at most 16 KiB per call. Its result reports the decoded byte count, whether the body ended, and terminal trailers. The streaming response head contains no body or trailers. `begin_response()` chooses fixed length when supplied and chunked framing when length is absent; `write_response_body()` copies 1–16,384 bytes into its operation before returning. `finish_response()` writes final framing and verifies a declared length was actually met.

For a response with a known two-byte body, the application can select fixed-length framing. The `response` below contains status and headers; the body is supplied in subsequent calls. A successful `begin_response()` preparation is only the first step and must be followed by running that operation, writing exactly two bytes, and finishing the response.

```cpp
vix::http::Response response{};
auto prepared = session.begin_response(response, std::uint64_t{2});
if (!prepared)
{
    // The session may be in the wrong phase or the head may be invalid.
}
```

The complete operation sequence is shown in the [streaming example](/docs/domains/http/#streaming-example). Supplying `std::nullopt` instead selects chunked framing for a body whose length is not known when the response head is prepared. The choice is a framing contract, not a promise that a partially sent response can be restarted.

```text
ready -> receive head -> read body ... end -> response ready
response ready -> begin head -> write body ... -> finish
finish + keep alive -> ready
finish + close policy or failure -> closed
```

The default HTTP/1.1 keep-alive policy applies only to this persistent server session. A request `Connection: close` or the caller's `close_after_response` ends reuse. `ready_for_request()` reports the local phase, not remote liveness. There is no public persistent client session, connection pool, upgrade, tunnel, or concurrent multiplexing. `Expect` requests are rejected by persistent receive rather than automatically sending `100 Continue`.

Each persistent receive, send and streaming operation gets a finite 30-second default deadline, capped by any earlier caller deadline. The optional idle deadline applies only until the first byte of the *next* request; it is not a replacement for the full operation deadline. A failed or cancelled operation retires the session. Buffered request bodies remain subject to the fixed 64 KiB ceiling; streaming changes how the application consumes data but does not abolish configured total budgets.

### Source code {#persistence-and-streaming--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#persistence-and-streaming--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#persistence-and-streaming--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
