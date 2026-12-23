# vix::network::AddressFamily

**Header:** `<vix/network/Address.hpp>` · **Namespace:** `vix::network`

```cpp
enum class AddressFamily : std::uint8_t
{
    ipv4,
    ipv6
};
```

Selects the numeric IP address family represented by an `Address`. This value does not establish host connectivity.

## ipv4

Selects the IPv4 numeric address representation. An IPv4 [`Address`](/docs/reference/network/types/address/) has a zero scope identifier. This enumerator does not establish that an IPv4 route or listener is available.

## ipv6

Selects the IPv6 numeric address representation. A parsed decimal scope identifier may be stored. IPv6 socket availability depends on the host network stack and configuration; the enum value alone does not establish runtime support.

## Example

```cpp
auto parsed = vix::network::Address::parse("::1");

if (parsed && parsed.value().family() == vix::network::AddressFamily::ipv6)
{
    // The value is a numeric IPv6 address, not a connected socket.
}
```

Parsing a numeric address does not perform name resolution or contact a peer.

## Source code

- [Address.hpp: enum declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L76)
- [Address.cpp: numeric parsing and formatting](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Address.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
