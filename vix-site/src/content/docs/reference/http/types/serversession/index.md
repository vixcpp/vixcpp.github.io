# vix::http::ServerSession

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Move-only one-request/one-response TCP session. The session owns its accepted transport and retires it after terminal response or failure.

## Public declaration and members

Public interface excerpt; private session state is omitted.

```cpp
class ServerSession final
{
public:
    ServerSession(ServerSession &&) noexcept;
    ServerSession &operator=(ServerSession &&) noexcept;
    ServerSession(const ServerSession &) = delete;
    ServerSession &operator=(const ServerSession &) = delete;
    ~ServerSession();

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
| [`Destructor`](#destructor) | Calls close; releases resources without promising application-level completion. |
| [`receive_request()`](#receive-request) | May be started once. Failure or cancellation retires the session. |
| [`send_response()`](#send-response) | Requires one successfully received request. Snapshots the response before returning the lazy operation. |
| [`close()`](#close) | Retires the session and transport; does not complete an unfinished exchange. |

### Move Constructor

```cpp
ServerSession(ServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
ServerSession &operator=(ServerSession &&) noexcept;
```

Replaces the handle and releases its previous state; active operations may still retain that state.

### Copy Constructor

```cpp
ServerSession(const ServerSession &) = delete;
```

Copy construction is unavailable.

### Copy Assignment

```cpp
ServerSession &operator=(const ServerSession &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~ServerSession();
```

Calls close; releases resources without promising application-level completion.

### Receive Request

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {});
```

May be started once. Failure or cancellation retires the session.

### Send Response

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {});
```

Requires one successfully received request. Snapshots the response before returning the lazy operation.

### Close

```cpp
void close() noexcept;
```

Retires the session and transport; does not complete an unfinished exchange.

## Lifecycle and ownership

A successful [`accept()`](/docs/reference/http/functions/accept/) completion yields a session that owns one accepted TCP transport. `receive_request()` prepares a lazy operation; awaiting it marks the single request attempt as started. A successful receive is required before `send_response()` can prepare its response snapshot. The response operation starts at most once. A failed or cancelled receive or send retires the session. The effective session deadline is inherited from admission and may be shortened by each operation's own deadline.

The provider must remain available for active operations. The public handle is move-only; moving or destroying it must not race with another access to that handle. Started operations retain shared session state, but their awaiters must remain alive through terminal completion. `close()` retires the transport and does not prove that the peer processed a response. A `Result` describes preparation; the awaited `Completion` describes execution.

## Example

Given an accepted `ServerSession session`, preparing a receive returns a result that must be checked before the operation is driven:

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

The session permits one request and one response. See [sessions and execution](/docs/domains/http/sessions-and-execution/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L110): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
