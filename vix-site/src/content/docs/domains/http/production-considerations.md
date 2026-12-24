## Production considerations {#production-considerations}

An application operating HTTP continuously needs admission limits, connection ownership, request budgets, deadlines, cancellation, error observation and a shutdown policy. The public `Limits` object bounds individual message work; it does not bound the number of sessions, application handlers, provider workers, TLS handshakes or kernel socket buffers. Persistent keep-alive can retain resources while a peer is idle. Supply an idle deadline and close sessions that your application no longer wants to serve.

| Resource or policy | Vix contract | Application decision |
| --- | --- | --- |
| Message size | `Limits` restricts each parsed or serialized message within the documented scopes. | Choose limits for the actual input format and bound aggregate sessions. |
| Idle connection | A persistent receive accepts an optional idle deadline until its first byte. | Decide how long an idle peer may retain a session and transport. |
| Admission | Network and HTTP operations can fail when provider or system capacity is unavailable. | Limit concurrent accepts, handlers and TLS handshakes. |
| Interrupted exchange | A terminal error or cancellation does not roll back bytes or remote actions. | Decide whether a request can be retried using application semantics. |
| Shutdown | Sessions and listeners own different resources. | Stop new admission, complete or cancel active work, then release resources. |

The public server session sequences protocol work but does not dispatch requests to a handler framework, implement authorization, rate limiting, caching or retries. The application must validate untrusted fields and body data, protect credentials in logs and memory, and define its own method/status semantics. HTTP alone has no confidentiality or peer authentication; use explicit TLS configuration where required. Even authenticated TLS does not authorize an HTTP operation.

An interrupted request can have remote effects without a complete response. Treat retries as an application policy. Avoid blindly repeating operations after timeout, cancellation or a broken connection. Use an application-level acknowledgment or idempotency mechanism if the outcome must be known. A successful `send_response()` means the serialized bytes were accepted under the transport operation's contract; it does not prove that the client processed them.

The documented Linux x86-64 exchanges do not establish complete protocol compliance, a security audit, a performance guarantee or universal production qualification. Re-evaluate provider support, OpenSSL maintenance, trust configuration, resource limits and failure policy for each deployment platform.

### Source code {#production-considerations--source-code}

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

### Related documentation {#production-considerations--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/#security-model)
- [Standard results and errors](/docs/standard/results-errors/)

### Specifications and external references {#production-considerations--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
