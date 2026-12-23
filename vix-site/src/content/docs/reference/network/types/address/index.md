# vix::network::Address

**Header:** `<vix/network/Address.hpp>` · **Namespace:** `vix::network`

Numeric IPv4 or IPv6 address value. Parsing does not resolve names, open a socket or contact a peer.

## Public declaration and members

```cpp
class Address
{
public:
    static vix::Result<Address> parse(std::string_view);
    [[nodiscard]] AddressFamily family() const noexcept;
    [[nodiscard]] std::uint32_t scope_id() const noexcept;
    [[nodiscard]] std::string display() const;
    friend bool operator==(const Address&, const Address&) noexcept = default;

private:
    // Address representation and inline definitions omitted from this excerpt.
};
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<Address> parse(std::string_view)`](#parse) | Parses numeric IPv4 or IPv6, with an optional decimal IPv6 scope. Invalid text returns invalid_address; input text is not retained. |
| [`AddressFamily family() const noexcept`](#family) | Returns ipv4 or ipv6. |
| [`std::uint32_t scope_id() const noexcept`](#scope-id) | Returns numeric scope; zero for IPv4 and for IPv6 without a nonzero scope. |
| [`std::string display() const`](#display) | Returns numeric text, including a nonzero IPv6 scope suffix. The platform formatter may normalize spelling. String allocation can fail under ordinary C++ rules; the implementation terminates if native numeric formatting unexpectedly fails. |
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

Returns numeric text, including a nonzero IPv6 scope suffix. The platform formatter may normalize spelling. String allocation can fail under ordinary C++ rules; the implementation terminates if native numeric formatting unexpectedly fails.

### Equality

```cpp
friend bool operator==(const Address &, const Address &) noexcept = default;
```

Compares family, bytes and scope rather than original spelling.

## Value and lifetime contract

The object owns its address family, bytes, and numeric scope identifier. It contains no port and owns no socket. Its compiler-generated copy and move operations have value semantics. Parsing and formatting do not resolve a hostname or establish connectivity.


## Example

```cpp
auto parsed = vix::network::Address::parse("::1");

if (parsed)
{
    const auto family = parsed.value().family();
    const auto text = parsed.value().display();
    // family is ipv6; text is a numeric address without a port.
}
```

See [addresses and endpoints](/docs/domains/network/addresses-and-endpoints/) for a complete validation example.

## Source code

- [Address.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L156)
- [Address.cpp: numeric parsing and formatting](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Address.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
