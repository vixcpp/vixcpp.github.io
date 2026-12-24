# vix::CancellationToken

**Header:** `<vix/Cancellation.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; private shared state and inline method bodies are omitted.

```cpp
class CancellationToken
{
public:
    CancellationToken() noexcept = default;
    CancellationToken(const CancellationToken &) = default;
    CancellationToken(CancellationToken &&) noexcept = default;
    CancellationToken &operator=(const CancellationToken &) = default;
    CancellationToken &operator=(CancellationToken &&) noexcept = default;
    ~CancellationToken() = default;

    [[nodiscard]] bool is_cancel_requested() const noexcept;
    [[nodiscard]] CancellationRegistration on_cancel(
        std::function<void()> callback) const;
};
```

Read-only observation and callbacks for a cancellation request.

Default token is empty, never reports a request, and returns an empty registration from `on_cancel` without invoking the callback. Copies share state. A moved-from token is empty and follows the default-token behavior. A callback registered after cancellation runs inline. A callback registered before cancellation runs on the requesting thread, at most once, in unspecified order. Exceptions escaping callbacks terminate. The request does not prove an operation has stopped.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Default token is empty; copying shares a source state. |
| Return | `is_cancel_requested()` observes the flag. `on_cancel` returns a move-only registration when active. |
| Preconditions | The callback must be nonempty; an empty callback terminates. |
| Callback timing | A late callback runs inline before registration returns. An earlier callback runs on the first requesting thread; order is unspecified. |
| Lifetime | A default token yields an empty registration. An active registration must outlive callback capture requirements. |
| Thread safety | Shared-state observation and registration coordinate with requests. Concurrent changes to the same token object need synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | Default construction creates an empty token; copying shares state and moving transfers this object's ownership. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept`: Observe the shared request flag. |
| [`on_cancel`](#on-cancel) | `CancellationRegistration on_cancel(std::function<void()> callback) const`: Register a nonempty callback; returned registration owns its lifetime. |

## Member contracts

### Construction

```cpp
CancellationToken() noexcept = default;

CancellationToken(const CancellationToken &) = default;

CancellationToken(CancellationToken &&) noexcept = default;

CancellationToken &operator=(const CancellationToken &) = default;

CancellationToken &operator=(CancellationToken &&) noexcept = default;
```

Empty or shared-state token.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Observe the shared request flag. This does not wait for callbacks to finish or establish that a participating operation has stopped.

For a default or moved-from token, the result is always `false`. A token retains shared observation state after its source is destroyed: an earlier request remains observable; if all sources were destroyed before any request, that state cannot be newly requested through the surviving token. Observing the flag creates no guarantee about application side effects or an operation's terminal result.

### On Cancel

`CancellationRegistration on_cancel(std::function<void()> callback) const`

Register a nonempty callback; the returned registration controls its lifetime. If cancellation already happened, the callback runs inline and the returned registration is empty. The call can therefore block on user callback code.

The callback is checked for emptiness **before** the token's state is checked. Passing an empty `std::function<void()>` violates the contract even on an empty token and terminates the process. An empty token with a valid callback returns an empty registration without invocation. Before a request, a registered callback may run on the thread that wins `request_cancel()`; its order relative to other callbacks is unspecified. An escaping callback exception terminates rather than becoming an Error. Keep captures valid until an active invocation has finished, including when registration teardown occurs from another cancellation callback.


## Special members

### Destructor

`~CancellationToken() = default;`

Release one shared-state observer.

## Example

```cpp
vix::CancellationSource source;
vix::CancellationToken token = source.token();

auto registration = token.on_cancel([]()
{
    // Record a request or notify application-owned state.
});
```

Keep `registration` alive while its callback may be needed. Requesting cancellation can invoke the callback synchronously; see [completion and cancellation](/docs/standard/cancellation/).

## Source code

- [Cancellation.hpp: token declaration and callback registration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Cancellation.hpp#L419)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/cancellation/)
