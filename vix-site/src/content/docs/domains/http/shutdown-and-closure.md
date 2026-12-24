## Message completion, TLS shutdown and connection closure {#shutdown-and-closure}

An HTTP response can be complete before its transport closes. A fixed `Content-Length`, a final chunk, or a status/method rule establishes the response's message boundary. TCP EOF is a transport event. TLS `close_notify` is an authenticated protocol closure event. These events answer different questions, and a successful HTTP status does not imply that every one occurred.

#### Persistent HTTPS client closure in Vix 3.0.1 {#shutdown-and-closure--persistent-https-client-closure-in-vix-3-0-1}

After one or more keep-alive responses, a Vix 3.0.0 client could send a valid TLS `close_notify` and still observe an unexpected EOF while completing shutdown. The responses could be complete even though the reciprocal TLS close failed. Vix 3.0.1 recognizes the authenticated peer notification before retiring the persistent transport and attempts the bounded reciprocal shutdown sequence. For example, a client that receives two complete responses and then closes TLS orderly can complete that exchange. An incomplete HTTP message still fails; a bare TCP EOF is not an authenticated TLS close. See [TLS shutdown and truncation](/docs/domains/tls/#shutdown-and-truncation) and the [persistent server session reference](/docs/reference/http/types/persistentserversession/).

The plain one-shot exchange sends `Connection: close`, reads a complete response and retires its TCP connection. It can parse a response whose body is delimited by TCP close, subject to its body budget. The public HTTPS client path instead requires explicit response framing; it rejects a close-delimited HTTPS body. This avoids treating an unauthenticated bare transport end as the body delimiter. After a complete framed HTTPS response, `https_exchange()` attempts the TLS shutdown operation. If the peer has already closed or reset the transport during that shutdown, the implementation can still return the complete validated HTTP response. **Do not infer authenticated reciprocal TLS closure from that successful HTTP result.** A failure before the framed response completes remains a failed exchange.

A one-request `HttpsServerSession::send_response()` transmits the framed response, sends and drains its own TLS `close_notify`, then retires the session without waiting indefinitely for a reciprocal alert from the client. Its success means the local response and shutdown policy completed; it does not prove that the client read or processed the response. A persistent HTTPS session that is closing uses its transport's TLS finish operation, which has the TLS channel's stronger bidirectional shutdown contract. An abortive `close()` does not promise any TLS alert.

| Observation | What can be concluded |
| --- | --- |
| Complete framed HTTP response | The parser accepted the entire message under its bounds. It does not establish application success or peer acknowledgment. |
| One-shot HTTPS client success | The response was framed and validated after an authenticated handshake. The reciprocal TLS closure may still have been absent when the peer closed transport during shutdown. |
| One-shot HTTPS server send success | Local response transmission and local alert-drain policy completed. It is not proof of peer receipt. |
| TLS `close_notify` observed | An authenticated TLS closure alert was received. Application message completeness must still be checked independently. |
| TCP EOF during an incomplete message | The HTTP exchange is incomplete and fails; it must not be interpreted as a new request or successful response. |

This distinction matters for application protocols that require a definitive transaction outcome. Add an application-level acknowledgment where needed. A timeout or cancellation after sending a request leaves remote processing uncertain. Retire a failed session and follow the [TLS shutdown contract](/docs/domains/tls/#shutdown-and-truncation) when it is necessary to establish authenticated closure explicitly.

<!-- version-history:persistent-https:start -->
### Version history {#shutdown-and-closure--version-history}

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="persistent-https version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>Persistent HTTPS; client-initiated authenticated close after keep-alive responses</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>The client could receive complete HTTP responses yet observe an unexpected EOF while waiting for reciprocal TLS shutdown because the server retired the transport first.</td><td>This concerned TLS closure after responses; it does not imply that the completed HTTP messages were lost.</td></tr><tr><td>3.0.1</td><td>Persistent HTTPS receive paths, including buffered and streaming requests</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The session recognizes authenticated peer closure before retirement and attempts the bounded reciprocal TLS shutdown sequence while operation state remains owned.</td><td>Incomplete headers or bodies still fail. Bare TCP EOF is not authenticated closure; cancellation and deadlines may interrupt shutdown.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:persistent-https:end -->

### Source code {#shutdown-and-closure--source-code}

- [HTTPS exchange engine](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PrivateTlsExchange.cpp): response framing and shutdown outcome classification.
- [HTTPS server API](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/HttpsApi.cpp): one-shot response and alert-drain policy.
- [Persistent sessions](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp): transport finish on closing persistent responses.
- [Public HTTPS declarations](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/include/vix/http/Https.hpp): exchange and session interfaces.

### Related documentation {#shutdown-and-closure--related-documentation}

- [HTTP framing and limits](/docs/domains/http/#framing-and-limits)
- [HTTPS and security](/docs/domains/http/#https-and-security)
- [Cancellation and deadlines](/docs/domains/http/#cancellation-and-deadlines)
- [TLS shutdown and truncation](/docs/domains/tls/#shutdown-and-truncation)
- [HTTP API reference](/docs/reference/http/)

### Specifications and external references {#shutdown-and-closure--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): message and connection framing.
- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/): TLS record and alert model.
