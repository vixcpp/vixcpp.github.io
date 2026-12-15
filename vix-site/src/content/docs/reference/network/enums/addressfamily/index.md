# vix::network::AddressFamily

**Header:** `<vix/network/Address.hpp>`

```cpp
enum class AddressFamily : std::uint8_t
{
    ipv4,
    ipv6
};
```

## ipv4

Numeric IPv4 addresses. `Address::scope_id()` is zero.

## ipv6

Numeric IPv6 addresses. A parsed decimal scope may be stored. Family support at runtime depends on the host network stack.

## Source code

- [Address.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
