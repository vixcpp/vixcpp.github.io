# vix::network::address_unavailable

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `24`

```cpp
inline constexpr auto address_unavailable = vix::ErrorIdentity::define<"vix.network">(24);
```

A native operation rejected the selected address as unavailable. A local bind may request an address that is not assigned to this host; a connect can also receive the platform equivalent. This differs from `address_in_use`, which reports a bind conflict.

## Handling

Inspect the address family and the host interface configuration, then choose an address the host can use. An `Address` value parsing successfully does not establish that the operating system can bind or connect with it.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the accompanying [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` and `endpoint` are existing Network objects. The identity may also be observed through other native socket operations.

```cpp
auto opened = provider.listen(endpoint);
if (!opened && opened.error().identity() == vix::network::address_unavailable)
{
    // Choose a local address available on this host.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L255)
- [PosixSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
