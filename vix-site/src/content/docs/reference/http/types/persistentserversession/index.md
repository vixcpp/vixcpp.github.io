# vix::http::PersistentServerSession

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Move-only serial HTTP/1.1 session over TCP or authenticated TLS. One complete request precedes one response; no parallel exchanges.

## Public declaration and members

```cpp
class PersistentServerSession;
```

| Member | Contract |
| --- | --- |
| [`PersistentServerSession(PersistentServerSession &&) noexcept;`](#move-constructor) | Transfers the handle; coordinate with active callers. |
| [`PersistentServerSession &operator=(PersistentServerSession &&) noexcept;`](#move-assignment) | Replaces the handle and retires its previous session. |
| [`PersistentServerSession(const PersistentServerSession &) = delete;`](#copy-constructor) | Copy construction is unavailable. |
| [`PersistentServerSession &operator=(const PersistentServerSession &) = delete;`](#copy-assignment) | Copy assignment is unavailable. |
| [`~PersistentServerSession();`](#destructor) | Calls close; pending operations still require terminal observation. |
| [`vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {}, std::optional<vix::Deadline> idle_deadline = {});`](#receive-request) | Buffers one complete request. Optional idle deadline only applies until its first byte; the operation has a finite 30-second cap. |
| [`vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {}, bool close_after_response = false);`](#send-response) | Requires completed request. Snapshots buffered response; may return to ready phase or close. |
| [`vix::Result<vix::network::Operation<StreamRequestHead>> receive_request_head(vix::network::OperationOptions = {}, std::optional<vix::Deadline> idle_deadline = {});`](#receive-request-head) | Yields parsed head before body; use read_request_body until end before replying. |
| [`vix::Result<vix::network::Operation<StreamBodyChunk>> read_request_body(std::span<std::byte>, vix::network::OperationOptions = {});`](#read-request-body) | Requires nonempty borrowed span; processes at most 16 KiB per call. Keep storage alive to terminal completion. |
| [`vix::Result<vix::network::Operation<void>> begin_response(const Response &, std::optional<std::uint64_t> body_length, vix::network::OperationOptions = {}, bool close_after_response = false);`](#begin-response) | Response supplies status, reason and headers only. Known length selects Content-Length; absent length selects chunked framing. |
| [`vix::Result<vix::network::Operation<void>> write_response_body(std::span<const std::byte>, vix::network::OperationOptions = {});`](#write-response-body) | Requires 1..16384 input bytes and a ready stream. Copies bytes into the operation before returning; lengths and budgets are checked. |
| [`vix::Result<vix::network::Operation<void>> finish_response(vix::network::OperationOptions = {});`](#finish-response) | Completes declared length or final chunk. A short fixed body fails and retires the session. |
| [`bool ready_for_request() const noexcept;`](#ready-for-request) | True only when another serial request can be started; does not promise a peer will send one. |
| [`void close() noexcept;`](#close) | Retires the persistent session and transport. |

### Move Constructor

```cpp
PersistentServerSession(PersistentServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
PersistentServerSession &operator=(PersistentServerSession &&) noexcept;
```

Replaces the handle and retires its previous session.

### Copy Constructor

```cpp
PersistentServerSession(const PersistentServerSession &) = delete;
```

Copy construction is unavailable.

### Copy Assignment

```cpp
PersistentServerSession &operator=(const PersistentServerSession &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~PersistentServerSession();
```

Calls close; pending operations still require terminal observation.

### Receive Request

```cpp
vix::Result<vix::network::Operation<Request>> receive_request(vix::network::OperationOptions = {}, std::optional<vix::Deadline> idle_deadline = {});
```

Buffers one complete request. Optional idle deadline only applies until its first byte; the operation has a finite 30-second cap.

### Send Response

```cpp
vix::Result<vix::network::Operation<void>> send_response(const Response &, vix::network::OperationOptions = {}, bool close_after_response = false);
```

Requires completed request. Snapshots buffered response; may return to ready phase or close.

### Receive Request Head

```cpp
vix::Result<vix::network::Operation<StreamRequestHead>> receive_request_head(vix::network::OperationOptions = {}, std::optional<vix::Deadline> idle_deadline = {});
```

Yields parsed head before body; use read_request_body until end before replying.

### Read Request Body

```cpp
vix::Result<vix::network::Operation<StreamBodyChunk>> read_request_body(std::span<std::byte>, vix::network::OperationOptions = {});
```

Requires nonempty borrowed span; processes at most 16 KiB per call. Keep storage alive to terminal completion.

### Begin Response

```cpp
vix::Result<vix::network::Operation<void>> begin_response(const Response &, std::optional<std::uint64_t> body_length, vix::network::OperationOptions = {}, bool close_after_response = false);
```

Response supplies status, reason and headers only. Known length selects Content-Length; absent length selects chunked framing.

### Write Response Body

```cpp
vix::Result<vix::network::Operation<void>> write_response_body(std::span<const std::byte>, vix::network::OperationOptions = {});
```

Requires 1..16384 input bytes and a ready stream. Copies bytes into the operation before returning; lengths and budgets are checked.

### Finish Response

```cpp
vix::Result<vix::network::Operation<void>> finish_response(vix::network::OperationOptions = {});
```

Completes declared length or final chunk. A short fixed body fails and retires the session.

### Ready For Request

```cpp
bool ready_for_request() const noexcept;
```

True only when another serial request can be started; does not promise a peer will send one.

### Close

```cpp
void close() noexcept;
```

Retires the persistent session and transport.

## Lifecycle and ownership

The session owns its transport. Operations are lazy and report a `Result` during preparation and a `Completion` when run. The Network provider must outlive active operations. Close or destruction releases the handle; neither proves that the remote application processed a response. Do not move or destroy the same public handle concurrently with another call without synchronization.

## Example

See the complete [loopback HTTP exchange](/docs/domains/http/getting-started/) and [message model](/docs/domains/http/messages-and-headers/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp) — validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
