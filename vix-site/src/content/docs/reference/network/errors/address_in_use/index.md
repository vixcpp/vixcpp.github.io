# vix::network::address_in_use

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `34`

```cpp
inline constexpr auto address_in_use = vix::ErrorIdentity::define<"vix.network">(34);
```

`Provider::listen()` could not bind the selected local address and port because that combination conflicts with an existing socket. The conflict depends on operating-system socket state and options; the identity does not identify which process owns the port.

## Handling

If a fixed port is unnecessary, construct the listener endpoint with port zero and inspect `TcpListener::local_endpoint()` after successful binding. For a required fixed port, release the conflicting resource or choose another permitted endpoint. Retrying the same bind without changing conditions has no guaranteed benefit.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the accompanying [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` and `endpoint` are existing Network objects. The error is a preparation result of `listen()`, so no listener is returned.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::address_in_use)
{
    // Select another local endpoint before retrying.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L486)
- [Network.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp#L980)
- [PosixSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
