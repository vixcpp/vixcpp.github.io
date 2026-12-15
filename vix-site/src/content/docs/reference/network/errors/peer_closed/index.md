# vix::network::peer_closed

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `31`

```cpp
inline constexpr auto peer_closed = vix::ErrorIdentity::define<"vix.network">(31);
```

An operation used a closed connection, listener, or transport, or the native backend reported closure. This identity does not represent every remote close: an ordinary receive into a nonempty buffer reports TCP end-of-stream as a successful result of zero bytes.

## Handling

Stop submitting work on the closed resource. Inspect whether the failure came from local closure or a native transport outcome. Reestablish a new connection only if the application protocol permits it.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `listener` is a TCP listener that may have been closed.

```cpp
auto local = listener.local_endpoint();
if (!local && local.error().identity() == vix::network::peer_closed)
{
    // The closed listener has no usable local endpoint.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L408)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
