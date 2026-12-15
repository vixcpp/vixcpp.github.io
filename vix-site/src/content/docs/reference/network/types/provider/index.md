# vix::network::Provider

**Header:** `<vix/network/Provider.hpp>` · **Namespace:** `vix::network`

Owning Network engine handle. Background and cooperative modes have different progress and thread requirements.

## Public declaration and members

```cpp
class Provider;
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<Provider> create()`](#create) | Creates background progression with a reactor and continuation workers; unavailable on WASI. |
| [`static vix::Result<Provider> create_cooperative()`](#create-cooperative) | Creates a thread-affine provider progressed by owner poll() or supported run(). |
| [`Provider(Provider &&) noexcept = default`](#move-constructor) | Transfers engine handle, not cooperative thread ownership. |
| [`Provider(const Provider &) = delete`](#copy-constructor) | Provider is noncopyable. |
| [`Provider &operator=(Provider &&) = delete`](#move-assignment) | Move assignment is unavailable. |
| [`Provider &operator=(const Provider &) = delete`](#copy-assignment) | Copy assignment is unavailable. |
| [`~Provider()`](#destructor) | Releases handle. Live dependent resources or wrong-thread cooperative destruction invoke a contract-fault path. |
| [`vix::Result<void> shutdown()`](#shutdown) | Stops engine only without live resources or operations; returns provider_in_use if dependencies remain. Repeated successful shutdown succeeds. |
| [`vix::Result<std::size_t> poll()`](#poll) | One nonblocking cooperative progress turn on owner thread; count is actions, not bytes or completions. |
| [`Operation<TcpConnection> connect(const Endpoint &, OperationOptions = {})`](#connect) | Creates lazy outgoing TCP connect; remote port zero fails when started. |
| [`vix::Result<TcpListener> listen(const Endpoint &, ListenOptions = {})`](#listen) | Synchronously binds and listens; port zero requests OS assignment. |

### Create

```cpp
static vix::Result<Provider> create();
```

Creates background progression with a reactor and continuation workers; unavailable on WASI.

### Create cooperative

```cpp
static vix::Result<Provider> create_cooperative();
```

Creates a thread-affine provider progressed by owner poll() or supported run().

### Move constructor

```cpp
Provider(Provider &&) noexcept = default;
```

Transfers engine handle, not cooperative thread ownership.

### Copy constructor

```cpp
Provider(const Provider &) = delete;
```

Provider is noncopyable.

### Move assignment

```cpp
Provider &operator=(Provider &&) = delete;
```

Move assignment is unavailable.

### Copy assignment

```cpp
Provider &operator=(const Provider &) = delete;
```

Copy assignment is unavailable.

### Destructor

```cpp
~Provider();
```

Releases handle. Live dependent resources or wrong-thread cooperative destruction invoke a contract-fault path.

### Shutdown

```cpp
vix::Result<void> shutdown();
```

Stops engine only without live resources or operations; returns provider_in_use if dependencies remain. Repeated successful shutdown succeeds.

### Poll

```cpp
vix::Result<std::size_t> poll();
```

One nonblocking cooperative progress turn on owner thread; count is actions, not bytes or completions.

### Connect

```cpp
Operation<TcpConnection> connect(const Endpoint &, OperationOptions = {});
```

Creates lazy outgoing TCP connect; remote port zero fails when started.

### Listen

```cpp
vix::Result<TcpListener> listen(const Endpoint &, ListenOptions = {});
```

Synchronously binds and listens; port zero requests OS assignment.

## Execution and lifecycle contract

Background progression can resume a coroutine on a Network continuation worker. Cooperative progression is confined to its creating thread; `poll()` is nonblocking and cannot be recursive. `run()` is a blocking bridge and may drive cooperative turns. The provider must outlive active resources and operations. `shutdown()` returns `provider_in_use` while leases or operations remain; its destructor does not silently cancel those dependencies. On WASI, background creation and blocking `run()` are unsupported.


## Example

[The loopback exchange](/docs/domains/network/getting-started/) creates a background provider and retires its connections before shutdown.

## Source code

- [Provider.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
