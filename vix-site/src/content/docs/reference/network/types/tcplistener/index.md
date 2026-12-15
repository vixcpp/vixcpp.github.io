# vix::network::TcpListener

**Header:** `<vix/network/TcpListener.hpp>` · **Namespace:** `vix::network`

Move-only owner of one bound TCP listener; accepted connections have independent ownership.

## Public declaration and members

```cpp
class TcpListener;
```

| Member | Observable contract |
| --- | --- |
| [`TcpListener(TcpListener &&) noexcept`](#move-constructor) | Transfers listener state; the source cannot accept again. |
| [`TcpListener(const TcpListener &) = delete`](#copy-constructor) | Copying is unavailable. |
| [`TcpListener &operator=(TcpListener &&) = delete`](#move-assignment) | Move assignment is unavailable. |
| [`TcpListener &operator=(const TcpListener &) = delete`](#copy-assignment) | Copy assignment is unavailable. |
| [`~TcpListener()`](#destructor) | Releases owned state; explicit close reports errors. |
| [`Operation<TcpConnection> accept(OperationOptions = {})`](#accept) | Creates lazy accept; only one active accept is allowed. Success transfers one independent connection. |
| [`vix::Result<Endpoint> local_endpoint() const`](#local-endpoint) | Returns actual bound address and OS-assigned port, or peer_closed on a closed/moved-from listener. |
| [`vix::Result<void> close()`](#close) | Stops new accepts and releases socket. Active accept returns operation_in_progress; prior accepted connections remain usable. |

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

A listener has one active accept slot. A second active accept violates the contract; `close()` instead returns `operation_in_progress` while that slot is occupied. Complete or cancel the accept and observe its terminal result before closure. Each accepted connection is independent and can outlive the listener. On a cooperative provider, public operations and destruction remain on the creating thread.


## Example

[The loopback exchange](/docs/domains/network/getting-started/) binds, accepts, closes the listener and then shuts down its provider.

## Source code

- [TcpListener.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpListener.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/connections-and-listeners/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
