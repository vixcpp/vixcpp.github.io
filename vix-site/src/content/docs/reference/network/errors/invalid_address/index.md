# vix::network::invalid_address

**Header:** `<vix/network/Address.hpp>` · **Domain:** `vix.network` · **Code:** `1`

```cpp
inline constexpr auto invalid_address = vix::ErrorIdentity::define<"vix.network">(1);
```

`Address::parse()` rejected text that is not a valid numeric IPv4 or IPv6 address, or rejected an invalid decimal IPv6 scope suffix. The parser does not resolve hostnames; a name such as `localhost` is not numeric address text. No socket operation has been attempted by parsing.

## Handling

Supply a numeric address in the supported format. Use an independently chosen name-resolution facility if the application starts from a hostname; successful parsing still does not establish reachability.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

The example intentionally supplies a hostname to a numeric parser; it does not contact a network.

```cpp
auto parsed = vix::network::Address::parse("localhost");
if (!parsed && parsed.error().identity() == vix::network::invalid_address)
{
    // Supply numeric IP text instead.
}
```

## Source code

- [Address.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L50)
- [Address.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
