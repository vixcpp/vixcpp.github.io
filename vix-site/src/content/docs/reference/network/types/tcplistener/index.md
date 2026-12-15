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

- [TcpListener.hpp: public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpListener.hpp#L255)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/connections-and-listeners/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
