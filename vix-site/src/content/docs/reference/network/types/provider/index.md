# vix::network::Provider

**Header:** `<vix/network/Provider.hpp>` · **Namespace:** `vix::network`

Owning Network engine handle. Background and cooperative modes have different progress and thread requirements.

## Public declaration and members

```cpp
class Provider
{
public:
    static vix::Result<Provider> create();
    static vix::Result<Provider> create_cooperative();

    Provider(Provider&&) noexcept = default;
    Provider(const Provider&) = delete;
    Provider& operator=(Provider&&) = delete;
    Provider& operator=(const Provider&) = delete;
    ~Provider();

    vix::Result<void> shutdown();
    vix::Result<std::size_t> poll();
    Operation<TcpConnection> connect(const Endpoint&, OperationOptions = {});
    vix::Result<TcpListener> listen(const Endpoint&, ListenOptions = {});

private:
    // Engine ownership and implementation access omitted from this excerpt.
};
```

| Member | Observable contract |
| --- | --- |
| [`create()`](#create) | Creates background progression with a reactor and continuation workers; unavailable on WASI. |
| [`create_cooperative()`](#create-cooperative) | Creates a thread-affine provider progressed by owner poll() or supported run(). |
| [`Move constructor`](#move-constructor) | Transfers engine handle, not cooperative thread ownership. |
| [`Copy constructor`](#copy-constructor) | Provider is noncopyable. |
| [`Move assignment`](#move-assignment) | Move assignment is unavailable. |
| [`Copy assignment`](#copy-assignment) | Copy assignment is unavailable. |
| [`Destructor`](#destructor) | Releases handle. Live dependent resources or wrong-thread cooperative destruction invoke a contract-fault path. |
| [`shutdown()`](#shutdown) | Stops engine only without live resources or operations; returns provider_in_use if dependencies remain. Repeated successful shutdown succeeds. |
| [`poll()`](#poll) | One nonblocking cooperative progress turn on owner thread; count is actions, not bytes or completions. |
| [`connect()`](#connect) | Creates lazy outgoing TCP connect; remote port zero fails when started. |
| [`listen()`](#listen) | Synchronously binds and listens; port zero requests OS assignment. |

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

<!-- version-history:listener-restart:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="listener-restart version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>POSIX TCP listeners after accepted connections close</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>An immediate bind to the same endpoint could fail with EADDRINUSE when earlier connections left TCP state behind.</td><td>The failure required a closed listener and relevant prior connection state; it did not affect every bind.</td></tr><tr><td>3.0.1</td><td>Supported POSIX TCP listeners</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>Provider::listen() configures listener address reuse before bind, allowing restart after the earlier listener closes.</td><td>A conflicting live listener remains rejected. No shared-port behavior is enabled. Windows retains its separate socket policy.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/vix/blob/53e3ca96b8f89355fa272e1c937568025de93f05/domains/network/src/PosixSocket.cpp) · [Vix 3.0.1](https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/domains/network/src/PosixSocket.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:listener-restart:end -->

## Execution and lifecycle contract

Background progression can resume a coroutine on a Network continuation worker. Cooperative progression is confined to its creating thread; `poll()` is nonblocking and cannot be recursive. `run()` is a blocking bridge and may drive cooperative turns. The provider must outlive active resources and operations. `shutdown()` returns `provider_in_use` while leases or operations remain; its destructor does not silently cancel those dependencies. Destroying a provider with live dependencies, or destroying a cooperative provider from a different thread, currently terminates. A moved-from provider reports `provider_stopped` from `shutdown()` and `poll()`. On WASI, background creation and blocking `run()` are unsupported.


## Example

```cpp
auto created = vix::network::Provider::create_cooperative();

if (created)
{
    auto provider = created.take();
    auto progressed = provider.poll();

    if (!progressed)
    {
        // Handle a progression failure.
    }

    auto stopped = provider.shutdown();
    // Handle stopped.error() if dependent resources still exist.
}
```

This fragment has no pending resources; a real application must retire them before shutdown. The [loopback exchange](/docs/domains/network/getting-started/) shows a background provider with connections.

## Source code

The links below identify the earlier reference inventory snapshot. The version history above links to the published Vix 3.0.1 listener implementation.

- [Provider.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Provider.hpp#L250)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/providers-and-progress/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
