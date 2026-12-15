# vix::network::invalid_port

**Header:** `<vix/network/Address.hpp>` · **Domain:** `vix.network` · **Code:** `2`

```cpp
inline constexpr auto invalid_port = vix::ErrorIdentity::define<"vix.network">(2);
```

`Endpoint::create()` rejected a port above 65535. A connection attempt can also reject port zero because zero denotes automatic local port selection for a listener, not a remote destination.

## Handling

Use a value from 0 through 65535 when constructing an endpoint. Use zero only for a local listener that should receive an operating-system-assigned port; inspect the resulting listener’s local endpoint afterward.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `address` is a previously parsed numeric `Address`. The invalid value is rejected before a socket is created.

```cpp
auto endpoint = vix::network::Endpoint::create(address, 65536);
if (!endpoint && endpoint.error().identity() == vix::network::invalid_port)
{
    // Select a port within the valid range.
}
```

## Source code

- [Address.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L66)
- [Address.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
