# vix::network::resource_exhausted

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `17`

```cpp
inline constexpr auto resource_exhausted = vix::ErrorIdentity::define<"vix.network">(17);
```

A required socket, reactor, worker, operation state, or related native resource could not be allocated. The identity can be produced during provider creation, listener or connection setup, or asynchronous operation preparation and execution.

## Handling

Bound concurrent connections and outstanding operations. Release completed resources and apply an application admission policy before retrying. This identity does not identify a single universal resource limit; retain the error message and affected operation context.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Provider creation can fail before any Network operation starts.

```cpp
auto created = vix::network::Provider::create();
if (!created && created.error().identity() == vix::network::resource_exhausted)
{
    // Reduce resource demand before trying another provider.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L98)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [PosixSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
