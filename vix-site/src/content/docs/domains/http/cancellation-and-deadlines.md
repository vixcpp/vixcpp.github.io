## Cancellation, deadlines and interrupted exchanges {#cancellation-and-deadlines}

HTTP operations carry `network::OperationOptions`, including Standard cancellation and an optional deadline. One-shot exchange and admission are capped at 30 seconds from preparation; persistent receive/send operations receive a fresh 30-second cap each. An earlier caller deadline wins. HTTPS composes this bound across TLS handshake and message work. The deadline is a time boundary observed by child operations, not a real-time scheduler promise. A cooperative Network provider still needs progress from its owner.

The caller can set a shorter deadline when preparing an exchange. This fragment assumes an existing `provider`, `endpoint` and `request`; creating `prepared` does not start the operation. The operation starts when it is awaited or passed to `network::run()`.

```cpp
vix::http::ExchangeOptions options{};
options.operation.deadline = vix::Deadline::after(vix::Duration::seconds(5));

auto prepared = vix::http::exchange(provider, endpoint, request, options);
if (!prepared)
{
    // Inspect prepared.error(); no HTTP operation was returned.
}
```

The five-second value is a caller policy, not a default. An operation that has started must remain owned until terminal completion. Releasing its message or transport state merely because a cancellation was requested would violate the operation lifetime contract.

Cancellation can occur before sending, while sending, while parsing, or during TLS shutdown. A terminal `CompletionStatus::Cancelled` reports that the local operation stopped under its cancellation contract. It does not prove that the peer received no bytes or performed no action. A deadline may produce a Network `timed_out` error. Operation failure or cancellation retires a one-shot or persistent session when the message boundary is no longer reliable. The caller must wait for the terminal completion before reclaiming any borrowed streaming read buffer.

A `CancellationSource` supplies the token to an operation, while the source remains available to the component that may request cancellation. Calling `request_cancel()` is a request; the terminal `Completion` determines whether cancellation won the race with success or failure. The source and token do not own the HTTP session.

| Interruption point | What remains uncertain |
| --- | --- |
| Before operation start | Preparation may already have validated/copied a request; no transport work has begun. |
| During request transmission | The peer may have received a prefix or an entire request. The public API does not return a precise transmitted byte count. |
| After complete request transmission, before response | The peer may have processed the request even when no response arrives. |
| During response reception | A partial response is not a complete `Response`; the session is retired. |
| During persistent streaming response | Headers or body bytes may already be on the wire; changing to another status cannot repair them. |

Vix does not automatically retry or roll back an HTTP exchange. The application's retry policy must account for method semantics, idempotency keys or another application-level mechanism as appropriate. Even a nominally idempotent method is not proof that an arbitrary peer implemented it correctly. A new request may need a new connection after interruption; do not reuse a retired session.

### Source code {#cancellation-and-deadlines--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#cancellation-and-deadlines--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#cancellation-and-deadlines--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
