## Sessions and execution {#sessions-and-execution}

The client `exchange(provider, endpoint, request, options)` validates and snapshots the request synchronously, then returns a lazy `network::Operation<Response>`. Starting it through `network::run` or `co_await` causes TCP connection, message transmission, response parsing and transport retirement. The operation succeeds only when it has a complete supported final response. The returned `Response` owns its fields and body. A non-2xx status does not turn a complete HTTP response into a failed completion.

After configuring a request with a valid HTTP/1.1 `Host` field, a synchronous caller can drive one exchange through its Network provider. This fragment assumes an existing `provider`, `endpoint` and `request`:

```cpp
auto prepared = vix::http::exchange(provider, endpoint, request);
if (!prepared)
{
    // Handle preparation failure; no exchange operation was returned.
    return;
}

auto observed = vix::network::run(provider, prepared.take());
if (!observed)
{
    // The operation runner could not complete its work.
    return;
}

if (observed.value().status() == vix::CompletionStatus::Success)
{
    const auto status = observed.value().value().status_code;
    // Interpret this HTTP status under the application's protocol policy.
}
```

The other terminal completion states are failure and cancellation. A caller must inspect those states before accessing an error or response value. Successful preparation does not imply successful connection, successful transmission, or a response from the peer.

On the server, the application creates a Network listener. `accept()` returns a lazy admission operation; a successful completion yields a [`ServerSession`](/docs/reference/http/types/serversession/) that owns one accepted TCP connection. Its valid sequence is:

```text
listener -> accept Success -> session
session -> receive_request Success -> application constructs Response
session -> send_response Success -> terminal one-exchange session
```

`send_response()` before a successful receive returns `invalid_session_state`. A receive can start once, and a response can start once. Preparation can fail before an operation exists; starting a returned operation can then fail or be cancelled. A malformed or incomplete request, cancellation, provider failure or transport error retires the session. Closing the listener stops future admission but does not itself complete an already accepted session.

One-shot `exchange()` and `accept()` use an absolute deadline at most 30 seconds from preparation, shortened by an earlier caller deadline. A server session's receive and response operations inherit the accepted session's deadline. This is an operation lifetime bound, not a guarantee that an arbitrary peer will produce a valid response. Network's provider drives child I/O; a cooperative provider must be progressed on its owner thread. The HTTP Domain does not own a separate worker pool or reactor. A lazy operation does not progress merely because a C++ object exists.

For repeated requests on one connection, use the separate [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) model. It is serial rather than multiplexed and has its own per-operation deadline policy. The public client convenience API is one-shot; it does not expose a persistent client pool.

### Source code {#sessions-and-execution--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#sessions-and-execution--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#sessions-and-execution--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
