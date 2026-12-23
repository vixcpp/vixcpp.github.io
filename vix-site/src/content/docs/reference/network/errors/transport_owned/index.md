# vix::network::transport_owned

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `35`

```cpp
inline constexpr auto transport_owned = vix::ErrorIdentity::define<"vix.network">(35);
```

An exclusive private Network transport lease owns a TCP resource, so an ordinary `TcpConnection` operation cannot access it. This can also appear when an operation prepared before ownership transfer starts afterward. The lease mechanism is for protocol integrations; it is not a public transport-transfer API.

## Handling

Use the higher-level owner’s public communication interface. Do not attempt ordinary TCP I/O on a connection after it has been transferred. A previously prepared operation is not guaranteed to remain usable across that ownership transition.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is an awaited ordinary TCP operation whose transport was already transferred. The fragment classifies a returned error; it does not construct a private lease.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::transport_owned)
{
    // Use the protocol object that owns the transport instead.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L526)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
