# vix::CancellationSource

**Header:** `<vix/Cancellation.hpp>` · **Namespace:** `vix`

## Declaration

Public interface excerpt; private shared state and inline method bodies are omitted.

```cpp
class CancellationSource
{
public:
    CancellationSource();
    CancellationSource(const CancellationSource &) = default;
    CancellationSource(CancellationSource &&) noexcept = default;
    CancellationSource &operator=(const CancellationSource &) = default;
    CancellationSource &operator=(CancellationSource &&) noexcept = default;
    ~CancellationSource() = default;

    [[nodiscard]] CancellationToken token() const noexcept;
    [[nodiscard]] bool request_cancel() const noexcept;
    [[nodiscard]] bool is_cancel_requested() const noexcept;
};
```

Authority to request cooperative cancellation.

Copies share cancellation state. Destruction alone does not request cancellation. After a move, the source object is empty; `token()` returns an empty token in that state, but `request_cancel()` and `is_cancel_requested()` require a valid source assignment first. Request and observation coordinate across threads; simultaneous mutation of the same source object requires external synchronization. Initial state construction can allocate.

## Contract

| Aspect | Behavior |
| --- | --- |
| Construction | Each default construction allocates an independent shared cancellation state; copies share that state. |
| Return | `token()` shares observation access. The first `request_cancel()` returns true; later requests return false. |
| Lifetime | Destroying a source releases its ownership but does not request cancellation; surviving tokens remain usable. |
| Thread safety | Concurrent request and observation are coordinated. Mutating the same source object via assignment or move needs synchronization. |
| Blocking and exceptions | The first request invokes callbacks synchronously and can wait for them. Escaping callback exceptions terminate. |
| Guarantee | A recorded request does not establish that an operation has stopped or returned a cancelled completion. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`construction`](#construction) | Default construction creates a new state; copying shares it and moving transfers this object's ownership. |
| [`token`](#token) | `CancellationToken token() const noexcept`: Give an observer a token sharing the state. |
| [`request_cancel`](#request-cancel) | `bool request_cancel() const noexcept`: Record the first request and invoke callbacks. Returns true only for the first request. |
| [`is_cancel_requested`](#is-cancel-requested) | `bool is_cancel_requested() const noexcept`: Observe whether a request was recorded. |

## Member contracts

### Construction

```cpp
CancellationSource();

CancellationSource(const CancellationSource &) = default;

CancellationSource(CancellationSource &&) noexcept = default;

CancellationSource &operator=(const CancellationSource &) = default;

CancellationSource &operator=(CancellationSource &&) noexcept = default;
```

Create or share cancellation state.

### Token

`CancellationToken token() const noexcept`

Give an observer a token sharing the state.

### Request Cancel

`bool request_cancel() const noexcept`

Record the first request and invoke callbacks synchronously on the requesting thread. Returns true only for the first request. A concurrent observer can see the request while callbacks are still running, so observing `true` does not prove callback completion or cancellation of any operation.

### Is Cancel Requested

`bool is_cancel_requested() const noexcept`

Observe whether a request was recorded.


## Special members

### Destructor

`~CancellationSource() = default;`

Release one shared-state owner without requesting cancellation.

## Example

```cpp
vix::CancellationSource source;
auto token = source.token();

bool first_request = source.request_cancel();
bool observed = token.is_cancel_requested();
```

The first request returns `true`; `observed` is then `true` for this token. The request does not stop a thread or operation by itself. See [completion and cancellation](/docs/standard/completion-cancellation/).

## Source code

- [Cancellation.hpp: source declaration and shared request behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp#L659)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/completion-cancellation/)
