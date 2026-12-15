# vix::network::host_unreachable

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `30`

```cpp
inline constexpr auto host_unreachable = vix::ErrorIdentity::define<"vix.network">(30);
```

The operating system reported that the selected destination host is unreachable. This can occur even if the surrounding network has a route. The identity reflects a native result, not proof about the remote application state.

## Handling

Check the numeric endpoint and local network conditions. Do not conflate this with `network_unreachable`, which reports a routing failure at the network level. Later attempts may have a different outcome.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the result of an awaited `Provider::connect()` operation.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::host_unreachable)
{
    // Report that this connection attempt could not reach the host.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L383)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
