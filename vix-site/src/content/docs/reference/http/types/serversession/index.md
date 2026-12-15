# vix::http::ServerSession

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Move-only one-request/one-response TCP session. The session owns its accepted transport and retires it after terminal response or failure.

## Public declaration and members

```cpp
class ServerSession;
```

| Member | Contract |
| --- | --- |
| [`ServerSession(ServerSession &&) noexcept;`](#move-constructor) | Transfers the handle; coordinate with active callers. |
| [`ServerSession &operator=(ServerSession &&) noexcept;`](#move-assignment) | Replaces the handle; the former session is retired. |
| [`ServerSession(const ServerSession &) = delete;`](#copy-constructor) | Copy construction is unavailable. |
| [`ServerSession &operator=(const ServerSession &) = delete;`](#copy-assignment) | Copy assignment is unavailable. |
| [`~ServerSession();`](#destructor) | Calls close; releases resources without promising application-level completion. |
| [`vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {});`](#receive-request) | May be started once. Failure or cancellation retires the session. |
| [`vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {});`](#send-response) | Requires one successfully received request. Snapshots the response before returning the lazy operation. |
| [`void close() noexcept;`](#close) | Retires the session and transport; does not complete an unfinished exchange. |

### Move Constructor

```cpp
ServerSession(ServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
ServerSession &operator=(ServerSession &&) noexcept;
```

Replaces the handle; the former session is retired.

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
vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {});
```

May be started once. Failure or cancellation retires the session.

### Send Response

```cpp
vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {});
```

Requires one successfully received request. Snapshots the response before returning the lazy operation.

### Close

```cpp
void close() noexcept;
```

Retires the session and transport; does not complete an unfinished exchange.

## Lifecycle and ownership

The session owns its transport. Operations are lazy and report a `Result` during preparation and a `Completion` when run. The Network provider must outlive active operations. Close or destruction releases the handle; neither proves that the remote application processed a response. Do not move or destroy the same public handle concurrently with another call without synchronization.

## Example

See the complete [loopback HTTP exchange](/docs/domains/http/getting-started/) and [message model](/docs/domains/http/messages-and-headers/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
