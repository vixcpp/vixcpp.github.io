## Ownership, lifetime and concurrent use {#ownership-and-concurrency}

`Request`, `Response`, `HeaderField` and received stream-head/chunk values own their strings and vectors. Public client and server send operations validate and snapshot outgoing messages before returning, so later edits to the original are independent. `PersistentServerSession::write_response_body()` snapshots up to 16 KiB before returning. In contrast, `read_request_body()` borrows the writable span until terminal completion. Preserve that storage, avoid concurrent access to it, and inspect the returned byte count before reusing it.

For a persistent session that has successfully received a request head, the read buffer remains owned by the caller while the operation is outstanding. The fragment drives one body read to a terminal state before examining or reusing the buffer:

```cpp
std::array<std::byte, 1024> buffer{};
auto prepared = session.read_request_body(buffer);
if (!prepared)
{
    return;
}

auto completed = vix::network::run(provider, prepared.take());
if (!completed || completed.value().status() != vix::CompletionStatus::Success)
{
    return;
}

auto chunk = completed.take().take();
// Only buffer[0] through buffer[chunk.bytes - 1] contain new body bytes.
```

The enclosing function must keep `session`, `provider` and `buffer` alive for the entire call. `chunk.end` indicates the end of the request body; a short nonterminal chunk does not. On failure or cancellation, do not infer a complete request from bytes already observed.

Session handles are move-only owners of accepted transport state. An active operation also retains its internal state; destroying or moving a public handle does not let the application destroy buffers still borrowed by that operation. The Network provider must outlive active sessions and child operations. `close()` retires transport resources; it does not manufacture a successful HTTP response or authenticated TLS shutdown. For an HTTPS session, closing may be abortive. Observe operation completions before destroying dependent objects.

A persistent session enforces one serial request-response exchange. Starting a second receive, a response before the request body ends, or overlapping response steps violates its state contract and returns `invalid_session_state`. The implementation uses internal synchronization for state transitions, but it does not make concurrent mutations of the same message or movement/destruction of a public session handle safe. Distinct sessions can progress independently subject to their shared provider, memory and transport resources. Protect application-owned state with ordinary C++ synchronization when accessed from several threads.

HTTP operations are lazy Network operations. `network::run` drives them to terminal completion; coroutine users must follow the Network awaiter lifetime rule. A returned operation cannot be treated as completed merely because its preparation succeeded. A one-shot `exchange()` owns its connection for that operation. A server listener remains separate from accepted session ownership; closing it prevents new accepts but does not by itself finish existing work.

### Source code {#ownership-and-concurrency--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#ownership-and-concurrency--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#ownership-and-concurrency--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
