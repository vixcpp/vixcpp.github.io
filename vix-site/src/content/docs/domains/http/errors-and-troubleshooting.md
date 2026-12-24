## Errors and troubleshooting {#errors-and-troubleshooting}

A public HTTP operation can fail during preparation or after being started. Preparation returns `Result<Operation<...>>`; a failed preparation has no operation to run. A running operation completes with a value, an error, or cancellation. Inspect `CompletionStatus` before reading the value or error. Some failures propagate a Network or TLS identity instead of `vix.http`. An HTTP status such as 404 is a valid parsed response, not an operation error. These are runtime values, distinct from Vix Toolchain diagnostics.

For an already completed client exchange, inspect the terminal state before accessing its payload. The `completion` below is a `vix::Completion<vix::http::Response>`; only the success branch has a response, and only the failure branch has an error.

```cpp
switch (completion.status())
{
case vix::CompletionStatus::Success:
    // completion.value().status_code is the peer's HTTP status.
    break;
case vix::CompletionStatus::Failure:
    // Inspect completion.error().identity() for an operation failure.
    break;
case vix::CompletionStatus::Cancelled:
    // The local operation observed cancellation.
    break;
}
```

| Observation | Layer and likely cause | Response |
| --- | --- | --- |
| [`invalid_message`](/docs/reference/http/errors/invalid_message/) | Malformed request fields, invalid Host/target, ambiguous framing or incomplete peer message. | Correct outgoing fields or reject/retire the incoming session. Do not reinterpret residual bytes as a new request. |
| [`message_too_large`](/docs/reference/http/errors/message_too_large/) | Body, head, trailer, decoded or serialized budget exceeded. | Adjust a justified limit or reject the message; bound application allocations separately. |
| [`unsupported_message`](/docs/reference/http/errors/unsupported_message/) | HTTP/1.0 outgoing message, unsupported trailer/connection field, upgrade, tunnel or expectation policy. | Use the supported HTTP/1.1 form or another protocol component. |
| [`invalid_session_state`](/docs/reference/http/errors/invalid_session_state/) | Response before request, overlapping or repeated session operation, incomplete streaming body. | Follow the serial state sequence and retire failed sessions. |
| [`invalid_transport_provider`](/docs/reference/http/errors/invalid_transport_provider/) | HTTPS accepted connection belongs to a different provider. | Use the provider that owns that TCP connection. |
| Network failure | Connect, accept, transfer, provider or deadline failure. | Inspect original Network identity; an incomplete request may already have reached the peer. |
| TLS failure | Trust, identity, handshake or secure transport failure. | Preserve TLS error; do not fall back to plaintext or weaken verification. |

A connection can succeed but HTTP parsing fail because transport reachability does not establish protocol compatibility. A request can transmit but receive no complete response because the peer closed, stalled or sent unsupported framing; the caller cannot infer whether it was processed. A session can report locally ready while the peer has gone away; the next operation is authoritative. Unexpected closure during a body is an incomplete message, not clean completion.

The parser and one-shot exchange also have internal `vix.http` classifications for malformed responses, unsupported response framing and an excessive number of informational responses; those constants are not installed in the public header. Callers should preserve the returned `Error` and handle its message and identity rather than assuming that all failures are among the five public constants. Never turn a parser failure into a fabricated HTTP status code.

### Source code {#errors-and-troubleshooting--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#errors-and-troubleshooting--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#errors-and-troubleshooting--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
