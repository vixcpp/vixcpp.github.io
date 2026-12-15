# vix::http::HttpsServerSession

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

Move-only one-request/one-response authenticated TLS session.

## Public declaration and members

```cpp
class HttpsServerSession;
```

| Member | Contract |
| --- | --- |
| [`HttpsServerSession(HttpsServerSession &&) noexcept;`](#move-constructor) | Transfers the handle; coordinate with active callers. |
| [`HttpsServerSession &operator=(HttpsServerSession &&) noexcept;`](#move-assignment) | Replaces the handle. |
| [`HttpsServerSession(const HttpsServerSession &) = delete;`](#copy-constructor) | Copy construction is unavailable. |
| [`HttpsServerSession &operator=(const HttpsServerSession &) = delete;`](#copy-assignment) | Copy assignment is unavailable. |
| [`~HttpsServerSession();`](#destructor) | Calls close; destruction is not a substitute for completed TLS shutdown. |
| [`vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {});`](#receive-request) | May be started once after successful TLS handshake; failure retires the session. |
| [`vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {});`](#send-response) | Requires one received request. Snapshots response and completes the HTTPS response/closure policy. |
| [`void close() noexcept;`](#close) | Abortively retires session and TLS transport. |

### Move Constructor

```cpp
HttpsServerSession(HttpsServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
HttpsServerSession &operator=(HttpsServerSession &&) noexcept;
```

Replaces the handle.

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
vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {});
```

May be started once after successful TLS handshake; failure retires the session.

### Send Response

```cpp
vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {});
```

Requires one received request. Snapshots response and completes the HTTPS response/closure policy.

### Close

```cpp
void close() noexcept;
```

Abortively retires session and TLS transport.

For the one-request server role, successful `send_response()` includes transmission of a local TLS close notification and draining it to transport. It does not wait indefinitely for a reciprocal client alert. See [message completion and closure](/docs/domains/http/shutdown-and-closure/).

## Lifecycle and ownership

The session owns its transport. Operations are lazy and report a `Result` during preparation and a `Completion` when run. The Network provider must outlive active operations. Close or destruction releases the handle; neither proves that the remote application processed a response. Do not move or destroy the same public handle concurrently with another call without synchronization.

## Example

See the complete [loopback HTTP exchange](/docs/domains/http/getting-started/) and [message model](/docs/domains/http/messages-and-headers/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp) — supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp) — validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
