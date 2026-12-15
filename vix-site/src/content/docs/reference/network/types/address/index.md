# vix::network::Address

**Header:** `<vix/network/Address.hpp>` · **Namespace:** `vix::network`

Numeric IPv4 or IPv6 address value. Parsing does not resolve names, open a socket or contact a peer.

## Public declaration and members

```cpp
class Address;
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<Address> parse(std::string_view)`](#parse) | Parses numeric IPv4 or IPv6, with an optional decimal IPv6 scope. Invalid text returns invalid_address; input text is not retained. |
| [`AddressFamily family() const noexcept`](#family) | Returns ipv4 or ipv6. |
| [`std::uint32_t scope_id() const noexcept`](#scope-id) | Returns numeric scope; zero for IPv4 and for IPv6 without a nonzero scope. |
| [`std::string display() const`](#display) | Returns normalized numeric text, including a nonzero IPv6 scope suffix; formatting allocation can fail under Standard policy. |
| [`friend bool operator==(const Address &, const Address &) noexcept = default`](#equality) | Compares family, bytes and scope rather than original spelling. |

### Parse

```cpp
static vix::Result<Address> parse(std::string_view);
```

Parses numeric IPv4 or IPv6, with an optional decimal IPv6 scope. Invalid text returns invalid_address; input text is not retained.

### Family

```cpp
AddressFamily family() const noexcept;
```

Returns ipv4 or ipv6.

### Scope id

```cpp
std::uint32_t scope_id() const noexcept;
```

Returns numeric scope; zero for IPv4 and for IPv6 without a nonzero scope.

### Display

```cpp
std::string display() const;
```

Returns normalized numeric text, including a nonzero IPv6 scope suffix; formatting allocation can fail under Standard policy.

### Equality

```cpp
friend bool operator==(const Address &, const Address &) noexcept = default;
```

Compares family, bytes and scope rather than original spelling.

## Value and lifetime contract

The object owns its address and port data. Ordinary compiler-generated copy and move operations copy or transfer the value; no socket is owned. `Endpoint::address()` is the one borrowed reference in this pair and must not outlive its Endpoint. Parsing and formatting do not resolve a hostname or establish connectivity.


## Example

[Numeric address validation](/docs/domains/network/addresses-and-endpoints/) compiles `Address::parse()` and checks its runtime error identity.

## Source code

- [Address.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
