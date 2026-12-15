# HTTP

HTTP is an official integrated Vix.cpp Domain. `<vix/http/Http.hpp>` owns HTTP/1.1 message parsing, serialization, framing, and bounded exchanges over Network. `<vix/http/Https.hpp>` composes the same protocol with TLS. These are protocol mechanisms; they do not route requests, create an application framework, or decide what a URL means to your service.

## Messages and limits

`Request` owns its method, target, version, header fields, body bytes, and trailers. `Response` owns its version, status, reason, headers, body, and trailers. Operations snapshot these values before returning, so a caller may edit or destroy its originals. The buffered message API holds a complete body in memory; it is suitable only when that body fits the configured limits. A `HeaderField` is a name/value pair, not a trusted authorization decision.

`Limits` separately bounds request and response body bytes, start-line bytes, header bytes and count, trailer bytes and count, total decoded message bytes, and serialized message bytes. Defaults allow 64 KiB bodies with a 128 KiB decoded and wire ceiling. A server can lower these values for its own resource policy. The limits control protocol-owned messages, not allocations inside application handlers, TLS, or kernel buffers.

Ambiguous `Content-Length`, conflicting transfer framing, invalid headers, oversized messages, and incomplete requests must fail rather than be reinterpreted as a subsequent request. The protocol distinguishes `invalid_message`, `message_too_large`, `invalid_session_state`, `unsupported_message`, and `invalid_transport_provider`. A response with status 204 or 304 has no body; it should be constructed with empty body data.

## One-exchange operations

`exchange(provider, endpoint, request, ExchangeOptions)` performs a client request and returns an `Operation<Response>`. `accept(provider, listener, ServerOptions)` returns a one-request `ServerSession`, whose `receive_request()` may start once and whose `send_response()` follows one successful receive. An operation fails or is cancelled according to its `OperationOptions`, and a failed or cancelled session receive retires that session. The client request is validated and snapshotted before the operation is returned. A finite 30-second deadline bounds the supported exchange, capped by an earlier caller deadline.

`https_exchange()` requires `TlsClientConfig` and authenticates the server before HTTP bytes are exchanged. `https_accept()` combines TCP admission and TLS handshaking for one convenience operation. For independent admission, accept a TCP connection through Network and pass it to `https_handshake(provider, std::move(connection), server_config, options)`. Ownership transfers only when that operation is successfully created; a preparation failure leaves it with the caller. Once transferred, the moved-from TCP object must not be reused. A failed, cancelled, or expired handshake retires the transport.

## Persistent sessions and streaming

`accept_persistent()` returns a `PersistentServerSession` over TCP. For HTTPS, accept TCP independently and call `https_handshake_persistent()` to obtain the same persistent session type over an authenticated TLS channel. The session processes sequential exchanges: receive one request, send its response, then begin the next. It retains unread bytes belonging to later messages, including bytes that arrived in the same transport read. It does not authorize parallel or out-of-order HTTP/1.1 responses.

`receive_request()` and `send_response()` keep the buffered interface. `receive_request_head()` instead exposes headers before the body, then `read_request_body(span<byte>)` incrementally fills a caller-owned buffer and reports byte count, end of body, and trailers. Do not interpret unread body bytes as a new request. `begin_response(response, optional_length)` sends status and headers; a known length uses `Content-Length`, while an unknown length selects supported chunked framing. Then call `write_response_body()` for bounded chunks and `finish_response()` for terminal framing. A response failure after headers were sent cannot be turned into a successful different status code; retire the connection safely.

The request-body span must remain valid until its read operation terminalizes. A response-body write snapshots at most 16 KiB before returning its operation, so producers should await completion and reuse bounded chunks. `ready_for_request()` reports whether the session can begin another exchange. `send_response(..., close_after_response)` and the corresponding streaming option let the application cap reuse. The optional idle deadline applies only until the first byte of the next request; the operation deadline bounds the full request. Individual persistent receive and send operations have a finite 30-second default.

## Security and deployment boundaries

Malformed, incomplete, cancelled, or failed exchanges retire a persistent session rather than risking an ambiguous next message. HTTPS additionally requires authenticated TLS shutdown where its operation contract calls for it. An HTTP-only executable does not require OpenSSL merely because HTTPS is present in the installed SDK. A deployment using HTTPS must include its managed runtime libraries and test library discovery after relocation. Domain integration does not establish a universal throughput, memory, or production security guarantee for an application built on top of it.
