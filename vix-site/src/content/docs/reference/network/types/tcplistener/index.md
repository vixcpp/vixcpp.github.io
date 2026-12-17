# vix::network::TcpListener

**Header:** `<vix/network/TcpListener.hpp>` · **Namespace:** `vix::network`

Move-only owner of one bound TCP listener; accepted connections have independent ownership.

## Public declaration and members

```cpp
class TcpListener
{
public:
    TcpListener(TcpListener&&) noexcept;
    TcpListener(const TcpListener&) = delete;
    TcpListener& operator=(TcpListener&&) = delete;
    TcpListener& operator=(const TcpListener&) = delete;
    ~TcpListener();

    Operation<TcpConnection> accept(OperationOptions = {});
    vix::Result<Endpoint> local_endpoint() const;
    vix::Result<void> close();

private:
    // Owning listener state and implementation access omitted from this excerpt.
};
```

| Member | Observable contract |
| --- | --- |
| [`Move constructor`](#move-constructor) | Transfers listener state; the source cannot accept again. |
| [`Copy constructor`](#copy-constructor) | Copying is unavailable. |
| [`Move assignment`](#move-assignment) | Move assignment is unavailable. |
| [`Copy assignment`](#copy-assignment) | Copy assignment is unavailable. |
| [`Destructor`](#destructor) | Releases owned state; explicit close reports errors. |
| [`accept()`](#accept) | Creates lazy accept; only one active accept is allowed. Success transfers one independent connection. |
| [`local_endpoint()`](#local-endpoint) | Returns actual bound address and OS-assigned port, or peer_closed on a closed/moved-from listener. |
| [`close()`](#close) | Stops new accepts and releases socket. Active accept returns operation_in_progress; prior accepted connections remain usable. |

### Move constructor

```cpp
TcpListener(TcpListener &&) noexcept;
```

Transfers listener state; the source cannot accept again.

### Copy constructor

```cpp
TcpListener(const TcpListener &) = delete;
```

Copying is unavailable.

### Move assignment

```cpp
TcpListener &operator=(TcpListener &&) = delete;
```

Move assignment is unavailable.

### Copy assignment

```cpp
TcpListener &operator=(const TcpListener &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~TcpListener();
```

Releases owned state; explicit close reports errors.

### Accept

```cpp
Operation<TcpConnection> accept(OperationOptions = {});
```

Creates lazy accept; only one active accept is allowed. Success transfers one independent connection.

### Local endpoint

```cpp
vix::Result<Endpoint> local_endpoint() const;
```

Returns actual bound address and OS-assigned port, or peer_closed on a closed/moved-from listener.

### Close

```cpp
vix::Result<void> close();
```

Stops new accepts and releases socket. Active accept returns operation_in_progress; prior accepted connections remain usable.

<!-- version-history:listener-restart:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="listener-restart version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX TCP listeners after accepted connections close</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>An immediate bind to the same endpoint could fail with EADDRINUSE when earlier connections left TCP state behind.</td><td>The failure required a closed listener and relevant prior connection state; it did not affect every bind.</td></tr><tr><td>3.0.1</td><td>Supported POSIX TCP listeners</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>Provider::listen() configures listener address reuse before bind, allowing restart after the earlier listener closes.</td><td>A conflicting live listener remains rejected. No shared-port behavior is enabled. Windows retains its separate socket policy.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/network/src/PosixSocket.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/PosixSocket.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:listener-restart:end -->

## Acceptance and closure contract

A listener has one active accept slot. A second active accept violates the contract; `close()` instead returns `operation_in_progress` while that slot is occupied. Complete or cancel the accept and observe its terminal result before closure. Each accepted connection is independent and can outlive the listener. On a cooperative provider, public operations and destruction remain on the creating thread. After move construction, `local_endpoint()` reports `peer_closed` and `close()` succeeds on the source, but `accept()` on it violates the contract and currently terminates.


## Example

Given a bound listener, inspect its actual endpoint before sharing the assigned port with a peer:

```cpp
auto bound = listener.local_endpoint();

if (bound)
{
    const auto assigned_port = bound.value().port();
    // A listener bound with port zero now has an OS-assigned port.
}
```

The [loopback exchange](/docs/domains/network/getting-started/) binds, accepts, and closes a listener.

## Source code

The links below identify the earlier reference inventory snapshot. The version history above links to the published Vix 3.0.1 listener implementation.

- [TcpListener.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpListener.hpp#L255)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/connections-and-listeners/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
