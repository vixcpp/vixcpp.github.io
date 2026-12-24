## Protocol security and untrusted input {#protocol-security}

A Network or TLS connection delivers bytes from another program. The HTTP layer must reject malformed message syntax and ambiguous framing before the application treats a request as complete. Vix validates start lines, field names and values, `Host`, length and transfer coding, chunk syntax, trailers and message budgets in its HTTP/1 parser. An invalid or incomplete request retires its session; it is not reinterpreted as a following request. This is a protocol boundary, not a substitute for application validation.

HTTP/1.1 permits several forms of message framing. Ambiguity between `Content-Length` and `Transfer-Encoding` is rejected, as are conflicting declared lengths. Unsupported transfer codings and forbidden trailer fields fail. These checks matter when communicating through multiple HTTP components that might otherwise disagree about message boundaries. The public API does not expose an arbitrary wire parser whose state an application can reset after failure. Do not reuse a retired session or attempt to recover by skipping unknown bytes.

`Limits` bounds individual message syntax and content. It does not limit the total number of accepted connections, application handler allocations, downstream work, TLS handshakes or kernel buffers. Long-running applications need their own admission and concurrency policy. A persistent connection can occupy resources while idle; use the supported idle deadline and explicit closure policy. The default 30-second operation cap bounds each operation's requested lifetime but does not certify deterministic cleanup latency or application work completion.

A valid `Authorization`, `Cookie` or other credential-bearing header is only protocol data. Vix does not verify its value, create a session identity or grant permissions. The application must authenticate and authorize under its own policy and avoid leaking secrets in logs. Likewise, a syntactically valid request target is not a safe filesystem path or permitted operation. Validate decoded and normalized application meaning separately. Do not infer that an HTTP method is safe in a particular application merely because the specification classifies that method as safe.

Plain HTTP does not provide confidentiality, integrity against active interference, or peer authentication. HTTPS composes a verified TLS client configuration and protects bytes after handshake, subject to the [TLS security model](/docs/domains/tls/#security-model). TLS does not make request bodies trustworthy or prevent resource exhaustion. The HTTP `Host` field and TLS expected peer identity are separate; a correct `Host` value does not prove that the remote certificate belongs to the intended peer.

The documented rejection behavior does not establish immunity to every parser or intermediary defect. Keep Vix and its dependencies updated, apply application limits, and treat failures as terminal where the session contract says so. Public callers still need the failure and resource boundaries documented here.

### Source code {#protocol-security--source-code}

- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): wire validation and framing.
- [One-shot HTTP API](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): bounded snapshots and session retirement.
- [Persistent session implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): serial processing and failure cleanup.
- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): limits and error identities.

### Related documentation {#protocol-security--related-documentation}

- [Framing and limits](/docs/domains/http/#framing-and-limits)
- [HTTPS and security](/docs/domains/http/#https-and-security)
- [Errors and troubleshooting](/docs/domains/http/#errors-and-troubleshooting)
- [TLS security model](/docs/domains/tls/#security-model)
- [HTTP API reference](/docs/reference/http/)

### Specifications and external references {#protocol-security--specifications-and-external-references}

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): method and field semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): message framing and connection rules.
