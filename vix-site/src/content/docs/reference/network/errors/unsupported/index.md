# vix::network::unsupported

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `25`

```cpp
inline constexpr auto unsupported = vix::ErrorIdentity::define<"vix.network">(25);
```

The selected platform, provider mode, or native socket backend does not offer the requested operation. For example, background-driven providers are unavailable on the current WASI backend, and `poll()` is a cooperative-provider operation. The identity can also map a native unsupported address family or protocol.

## Handling

Choose a capability supported by the target platform and provider mode. A public declaration’s availability does not establish that every backend can execute it. Preserve the error context to identify the unsupported operation.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` may be background-driven; `poll()` is defined for cooperative providers.

```cpp
auto progress = provider.poll();
if (!progress && progress.error().identity() == vix::network::unsupported)
{
    // Choose the progress API for this provider mode.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L277)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
