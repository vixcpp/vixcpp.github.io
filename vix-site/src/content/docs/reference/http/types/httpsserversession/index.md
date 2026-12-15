# vix::http::HttpsServerSession

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

Move-only one-request/one-response server session over a negotiated TLS channel. The server presents its certificate; this public interface does not authenticate the client.

## Public declaration and members

Public interface excerpt; private session state is omitted.

```cpp
class HttpsServerSession final
{
public:
    HttpsServerSession(HttpsServerSession &&) noexcept;
    HttpsServerSession &operator=(HttpsServerSession &&) noexcept;
    HttpsServerSession(const HttpsServerSession &) = delete;
    HttpsServerSession &operator=(const HttpsServerSession &) = delete;
    ~HttpsServerSession();

    [[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
        vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
        const Response &, vix::network::OperationOptions = {});
    void close() noexcept;
};
```

| Member | Contract |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfers the handle; coordinate with active callers. |
| [`Move assignment`](#move-assignment) | Replaces the handle and releases its previous state; active operations may still retain that state. |
| [`Copy constructor`](#copy-constructor) | Copy construction is unavailable. |
| [`Copy assignment`](#copy-assignment) | Copy assignment is unavailable. |
| [`Destructor`](#destructor) | Calls close; destruction is not a substitute for completed TLS shutdown. |
| [`receive_request()`](#receive-request) | May be started once after successful TLS handshake; failure retires the session. |
| [`send_response()`](#send-response) | Requires one received request. Snapshots response and completes the HTTPS response/closure policy. |
| [`close()`](#close) | Abortively retires session and TLS transport. |

### Move Constructor

```cpp
HttpsServerSession(HttpsServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
HttpsServerSession &operator=(HttpsServerSession &&) noexcept;
```

Replaces the handle and releases its previous state; active operations may still retain that state.

### Copy Constructor

```cpp
HttpsServerSession(const HttpsServerSession &) = delete;
```

Copy construction is unavailable.

### Copy Assignment

```cpp
HttpsServerSession &operator=(const HttpsServerSession &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~HttpsServerSession();
```

Calls close; destruction is not a substitute for completed TLS shutdown.

### Receive Request

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {});
```

May be started once after successful TLS handshake; failure retires the session.

### Send Response

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {});
```

Requires one received request. Snapshots response and completes the HTTPS response/closure policy.

### Close

```cpp
void close() noexcept;
```

Abortively retires session and TLS transport.

For the one-request server role, successful `send_response()` includes transmission of a local TLS close notification and draining it to transport. It does not wait indefinitely for a reciprocal client alert. See [message completion and closure](/docs/domains/http/shutdown-and-closure/).

## Lifecycle and ownership

A successful [`https_accept()`](/docs/reference/http/functions/https_accept/) or [`https_handshake()`](/docs/reference/http/functions/https_handshake/) completion yields this session after server-side TLS negotiation. The session owns the TLS channel and accepted TCP transport. `receive_request()` prepares one lazy request operation. Its successful completion is required before `send_response()` can snapshot a response. A failed or cancelled operation retires the session. Session operations inherit the effective handshake deadline and may be shortened by their own deadlines.

The provider must remain available while operations are active. The public handle is move-only; coordinate moving, closing, and destruction with other access to that handle. Started operations retain shared state, but their awaiters must remain alive through completion. `close()` releases resources without completing an unfinished HTTP response or proving reciprocal TLS closure. A successful response operation sends a local TLS close notification, but it does not establish that the peer application processed the response.

## Example

Given an accepted `HttpsServerSession session`, request reception follows successful TLS handshake and session construction:

```cpp
auto prepared = session.receive_request();

if (!prepared)
{
    // Handle preparation failure.
}
else
{
    auto operation = prepared.take();
    // Await the operation before using the request.
}
```

The session permits one request and one response. `close()` releases resources without proving reciprocal TLS close notification; see [shutdown and closure](/docs/domains/http/shutdown-and-closure/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L13): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
