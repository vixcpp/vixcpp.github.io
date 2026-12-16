# HTTP

HTTP is Vix's protocol Domain for bounded HTTP/1.1 communication. It represents requests and responses as owned C++ values, parses and serializes HTTP/1.1 messages, and coordinates one-shot or serial persistent exchanges over Network. The separate HTTPS composition uses an authenticated TLS channel. The application decides what a request means and how to produce a response; HTTP does not supply routing, middleware or application authorization.

A client [request](/docs/reference/http/types/request/) is a value until an [`exchange()`](/docs/reference/http/functions/exchange/) is started. A server [`ServerSession`](/docs/reference/http/types/serversession/) or [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) owns an accepted connection and enforces request-before-response ordering. The HTTP parser and serializer are private; their behavior is available through these exchange and session operations. Callers inspect Standard `Result` during preparation and `Completion` after an operation runs.

```text
Request/Response values --validate and snapshot--> HTTP operation
HTTP/1.1 framing   --send/receive-----------> Network TCP
HTTPS composition  --handshake and records---> TLS --owns--> Network TCP
```

## Supported boundary

| Capability | Current public behavior |
| --- | --- |
| Protocol | HTTP/1.1 outbound messages and sessions. The parser recognizes some HTTP/1.0 input, but that is not a complete public HTTP/1.0 communication mode. HTTP/2 and HTTP/3 are unsupported. |
| Client | One complete request and response per `exchange()` or `https_exchange()`; no automatic redirects, retries, cookies or connection pool. |
| Server | One-request `ServerSession`, or serial HTTP/1.1 exchanges through `PersistentServerSession`. An application must supply a Network listener. |
| Bodies | Buffered request/response values with 64 KiB one-shot body ceiling; persistent server request-body reads and response-body writes support bounded chunks. |
| Security | Plain HTTP has no confidentiality or peer authentication. HTTPS requires explicit TLS configuration and successful certificate/identity verification on the client. |

## Read the contracts

- [Getting started](/docs/domains/http/getting-started/) runs a complete loopback exchange.
- [Authenticated HTTP example](/docs/domains/http/https-getting-started/) runs the same exchange over verified TLS.
- [Protocol model](/docs/domains/http/protocol-model/) introduces messages, methods, statuses and supported versions.
- [Messages and headers](/docs/domains/http/messages-and-headers/) covers owned data, validation and request targets.
- [Framing and limits](/docs/domains/http/framing-and-limits/) explains message boundaries and resource budgets.
- [Sessions and execution](/docs/domains/http/sessions-and-execution/) traces client and server operation lifecycles.
- [Persistence and streaming](/docs/domains/http/persistence-and-streaming/) explains serial reuse and bounded body chunks.
- [Streaming example](/docs/domains/http/streaming-example/) builds a chunked response with a persistent server session.
- [HTTPS and security](/docs/domains/http/https-and-security/) separates protocol processing from TLS authentication.
- [Protocol security](/docs/domains/http/protocol-security/) explains untrusted input and application responsibilities.
- [Cancellation and deadlines](/docs/domains/http/cancellation-and-deadlines/) describes interrupted exchanges and retry uncertainty.
- [Shutdown and closure](/docs/domains/http/shutdown-and-closure/) distinguishes complete HTTP messages from TLS alerts and TCP EOF.
- [Ownership and concurrency](/docs/domains/http/ownership-and-concurrency/) defines value, operation and transport lifetimes.
- [Interoperability and platform support](/docs/domains/http/interoperability-and-platform/) records verified scope and external integration.
- [Errors and troubleshooting](/docs/domains/http/errors-and-troubleshooting/) maps failures to layers.
- [Production considerations](/docs/domains/http/production-considerations/) covers admission, observability and limits.
- [API reference](/docs/reference/http/) indexes the explicit public declarations.

## Source code

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): message, session, operation and error interfaces.
- [HTTPS declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): HTTP and TLS composition interfaces.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire syntax, framing and validation.
- [HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot operations and message snapshots.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial exchanges and streaming.
- [HTTPS API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): authenticated transport composition.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP API reference](/docs/reference/http/)
- [HTTP framing and limits](/docs/domains/http/framing-and-limits/)
- [Network Domain](/docs/domains/network/)
- [TLS security model](/docs/domains/tls/security-model/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Engineering analysis of transport, TLS, and HTTP boundaries](/engineering/qualification/tls-http/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): methods, statuses and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): wire framing and connection behavior.
- [HTTP Caching, RFC 9111](https://www.rfc-editor.org/info/rfc9111/): caching semantics; Vix has no cache engine.
- [URI Syntax, RFC 3986](https://www.rfc-editor.org/info/rfc3986/): request-target background.
