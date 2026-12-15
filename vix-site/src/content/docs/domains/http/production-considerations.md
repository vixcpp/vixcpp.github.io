# Production considerations

An application operating HTTP continuously needs admission limits, connection ownership, request budgets, deadlines, cancellation, error observation and a shutdown policy. The public `Limits` object bounds individual message work; it does not bound the number of sessions, application handlers, provider workers, TLS handshakes or kernel socket buffers. Persistent keep-alive can retain resources while a peer is idle. Supply an idle deadline and close sessions that your application no longer wants to serve.

The public server session sequences protocol work but does not dispatch requests to a handler framework, implement authorization, rate limiting, caching or retries. The application must validate untrusted fields and body data, protect credentials in logs and memory, and define its own method/status semantics. HTTP alone has no confidentiality or peer authentication; use explicit TLS configuration where required. Even authenticated TLS does not authorize an HTTP operation.

An interrupted request can have remote effects without a complete response. Treat retries as an application policy. Avoid blindly repeating operations after timeout, cancellation or a broken connection. Use an application-level acknowledgment or idempotency mechanism if the outcome must be known. A successful `send_response()` means the serialized bytes were accepted under the transport operation's contract; it does not prove that the client processed them.

The focused tests and loopback exchanges validate particular Linux x86-64 configurations. They are not a complete protocol compliance suite, security audit, performance guarantee or universal production qualification. Re-evaluate provider support, OpenSSL maintenance, trust configuration, resource limits and failure policy for each deployment platform.

## Source code

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp) — HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) — wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp) — serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp) — authenticated transport composition.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/framing-and-limits/)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/security-model/)
- [Standard results and errors](/docs/standard/results-errors/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/) — methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/) — wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/) — caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/) — request-target background.
