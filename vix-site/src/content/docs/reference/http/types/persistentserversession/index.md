# vix::http::PersistentServerSession

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Move-only serial HTTP/1.1 server session over TCP or a negotiated TLS channel. One complete request precedes one response; parallel exchanges are unsupported. Server-side TLS negotiation does not authenticate clients through this API.

## Public declaration and members

Public interface excerpt; private session state is omitted.

```cpp
class PersistentServerSession final
{
public:
    PersistentServerSession(PersistentServerSession &&) noexcept;
    PersistentServerSession &operator=(PersistentServerSession &&) noexcept;
    PersistentServerSession(const PersistentServerSession &) = delete;
    PersistentServerSession &operator=(const PersistentServerSession &) = delete;
    ~PersistentServerSession();

    [[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
        vix::network::OperationOptions = {},
        std::optional<vix::Deadline> idle_deadline = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
        const Response &, vix::network::OperationOptions = {},
        bool close_after_response = false);
    [[nodiscard]] vix::Result<vix::network::Operation<StreamRequestHead>>
    receive_request_head(vix::network::OperationOptions = {},
                         std::optional<vix::Deadline> idle_deadline = {});
    [[nodiscard]] vix::Result<vix::network::Operation<StreamBodyChunk>>
    read_request_body(std::span<std::byte>, vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    begin_response(const Response &, std::optional<std::uint64_t> body_length,
                   vix::network::OperationOptions = {},
                   bool close_after_response = false);
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    write_response_body(std::span<const std::byte>,
                        vix::network::OperationOptions = {});
    [[nodiscard]] vix::Result<vix::network::Operation<void>>
    finish_response(vix::network::OperationOptions = {});
    [[nodiscard]] bool ready_for_request() const noexcept;
    void close() noexcept;
};
```

| Member | Contract |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfers the handle; coordinate with active callers. |
| [`Move assignment`](#move-assignment) | Replaces the handle and releases its previous state; active operations may still retain that state. |
| [`Copy constructor`](#copy-constructor) | Copy construction is unavailable. |
| [`Copy assignment`](#copy-assignment) | Copy assignment is unavailable. |
| [`Destructor`](#destructor) | Calls close; pending operations still require terminal observation. |
| [`receive_request()`](#receive-request) | Buffers one complete request. Optional idle deadline only applies until its first byte; the operation has a finite 30-second cap. |
| [`send_response()`](#send-response) | Requires completed request. Snapshots buffered response; may return to ready phase or close. |
| [`receive_request_head()`](#receive-request-head) | Yields parsed head before body; use read_request_body until end before replying. |
| [`read_request_body()`](#read-request-body) | Requires nonempty borrowed span; processes at most 16 KiB per call. Keep storage alive to terminal completion. |
| [`begin_response()`](#begin-response) | Response supplies status, reason and headers only. Known length selects Content-Length; absent length selects chunked framing. |
| [`write_response_body()`](#write-response-body) | Requires 1..16384 input bytes and a ready stream. Copies bytes into the operation before returning; lengths and budgets are checked. |
| [`finish_response()`](#finish-response) | Completes declared length or final chunk. A short fixed body fails and retires the session. |
| [`ready_for_request()`](#ready-for-request) | True only when another serial request can be started; does not promise a peer will send one. |
| [`close()`](#close) | Retires the persistent session and transport. |

### Move Constructor

```cpp
PersistentServerSession(PersistentServerSession &&) noexcept;
```

Transfers the handle; coordinate with active callers.

### Move Assignment

```cpp
PersistentServerSession &operator=(PersistentServerSession &&) noexcept;
```

Replaces the handle and releases its previous state; active operations may still retain that state.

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
[[nodiscard]] vix::Result<vix::network::Operation<Request>> receive_request(
    vix::network::OperationOptions = {},
    std::optional<vix::Deadline> idle_deadline = {});
```

Buffers one complete request. Optional idle deadline only applies until its first byte; the operation has a finite 30-second cap.

### Send Response

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>> send_response(
    const Response &, vix::network::OperationOptions = {},
    bool close_after_response = false);
```

Requires completed request. Snapshots buffered response; may return to ready phase or close.

### Receive Request Head

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<StreamRequestHead>>
receive_request_head(vix::network::OperationOptions = {},
                     std::optional<vix::Deadline> idle_deadline = {});
```

Yields parsed head before body; use read_request_body until end before replying.

### Read Request Body

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<StreamBodyChunk>>
read_request_body(std::span<std::byte>,
                  vix::network::OperationOptions = {});
```

Requires nonempty borrowed span; processes at most 16 KiB per call. Keep storage alive to terminal completion.

### Begin Response

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
begin_response(const Response &, std::optional<std::uint64_t> body_length,
               vix::network::OperationOptions = {},
               bool close_after_response = false);
```

Response supplies status, reason and headers only. Known length selects Content-Length; absent length selects chunked framing.

### Write Response Body

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
write_response_body(std::span<const std::byte>,
                    vix::network::OperationOptions = {});
```

Requires 1..16384 input bytes and a ready stream. Copies bytes into the operation before returning; lengths and budgets are checked.

### Finish Response

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<void>>
finish_response(vix::network::OperationOptions = {});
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

<!-- version-history:persistent-https:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="persistent-https version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>Persistent HTTPS; client-initiated authenticated close after keep-alive responses</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>The client could receive complete HTTP responses yet observe an unexpected EOF while waiting for reciprocal TLS shutdown because the server retired the transport first.</td><td>This concerned TLS closure after responses; it does not imply that the completed HTTP messages were lost.</td></tr><tr><td>3.0.1</td><td>Persistent HTTPS receive paths, including buffered and streaming requests</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The session recognizes authenticated peer closure before retirement and attempts the bounded reciprocal TLS shutdown sequence while operation state remains owned.</td><td>Incomplete headers or bodies still fail. Bare TCP EOF is not authenticated closure; cancellation and deadlines may interrupt shutdown.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/http/src/PersistentSession.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/http/src/PersistentSession.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:persistent-https:end -->

## Lifecycle and ownership

A successful [`accept_persistent()`](/docs/reference/http/functions/accept_persistent/) or [`https_handshake_persistent()`](/docs/reference/http/functions/https_handshake_persistent/) completion yields a session owning its transport. The phase sequence is: ready for request, receiving request, ready for response, sending response, then ready for another request or closed. Streaming reception separates the request head from its body; the body must be read to `StreamBodyChunk::end` before responding. Streaming response construction proceeds through `begin_response()`, zero or more `write_response_body()` calls, and `finish_response()`. Failure or cancellation retires the session rather than restoring the previous phase.

Each receive or send operation has a finite 30-second default deadline, shortened by an earlier caller deadline. An optional idle deadline applies only until the first request byte; it does not replace the full operation deadline. `read_request_body()` borrows a nonempty span and may write to it until the operation completes. `write_response_body()` copies 1 to 16384 input bytes before returning its lazy operation. Keep the provider available for active operations and keep a started operation's awaiter alive through completion. Coordinate moving, closing, or destroying the same public handle with other access. `close()` releases the transport; it does not prove that a peer processed the response.

## Example

Given an accepted `PersistentServerSession session`, inspect readiness before starting the next serial request:

```cpp
if (session.ready_for_request())
{
    auto prepared = session.receive_request();
    // Check prepared, then await its operation before starting a response.
}
```

Do not begin a second exchange until the preceding response has completed. See [persistence and streaming](/docs/domains/http/persistence-and-streaming/).

## Source code

The links below identify the earlier reference inventory snapshot. The version history above links to the published Vix 3.0.1 persistent-session implementation.

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L142): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
