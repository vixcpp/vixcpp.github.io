# vix::network::permission_denied

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `23`

```cpp
inline constexpr auto permission_denied = vix::ErrorIdentity::define<"vix.network">(23);
```

The operating system denied a socket operation. Binding to a restricted local address or port is one possible cause; native network policy can deny other operations. The error is platform and environment dependent.

## Handling

Inspect the selected endpoint and native error context. Use an address and port allowed by the application’s deployment environment. Do not assume that a numerically valid endpoint is permitted to bind or connect.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` and `endpoint` are existing objects. The example only prepares a local listener.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::permission_denied)
{
    // Select a permitted local endpoint or correct the deployment policy.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L233)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
