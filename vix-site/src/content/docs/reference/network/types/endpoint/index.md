# vix::network::Endpoint

**Header:** `<vix/network/Address.hpp>` · **Namespace:** `vix::network`

Value combining an Address and a 16-bit TCP port; construction performs no network I/O.

## Public declaration and members

```cpp
class Endpoint
{
public:
    static vix::Result<Endpoint> create(Address, std::uint32_t);
    [[nodiscard]] const Address& address() const noexcept;
    [[nodiscard]] std::uint16_t port() const noexcept;
    friend bool operator==(const Endpoint&, const Endpoint&) noexcept = default;

private:
    // Address and port storage and inline definitions omitted from this excerpt.
};
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<Endpoint> create(Address, std::uint32_t)`](#create) | Accepts 0 through 65535, returns invalid_port above that range. Port zero is valid as a value and for listener allocation, but not for outgoing connect. |
| [`const Address &address() const noexcept`](#address) | Borrows the stored address; reference expires with or when moving the endpoint. |
| [`std::uint16_t port() const noexcept`](#port) | Returns the stored port, including zero before OS assignment. |
| [`friend bool operator==(const Endpoint &, const Endpoint &) noexcept = default`](#equality) | Compares stored address and port; does not test connectivity. |

### Create

```cpp
static vix::Result<Endpoint> create(Address, std::uint32_t);
```

Accepts 0 through 65535, returns invalid_port above that range. Port zero is valid as a value and for listener allocation, but not for outgoing connect.

### Address

```cpp
const Address &address() const noexcept;
```

Borrows the stored address; reference expires with or when moving the endpoint.

### Port

```cpp
std::uint16_t port() const noexcept;
```

Returns the stored port, including zero before OS assignment.

### Equality

```cpp
friend bool operator==(const Endpoint &, const Endpoint &) noexcept = default;
```

Compares stored address and port; does not test connectivity.

## Value and lifetime contract

The endpoint owns its address and port values, with compiler-generated copy and move operations. It owns no socket. The reference from `address()` borrows storage inside this endpoint and must not outlive it or be used across a move of that endpoint. Endpoint construction performs no name resolution or connection attempt.


## Example

```cpp
auto address = vix::network::Address::parse("127.0.0.1");

if (address)
{
    auto endpoint = vix::network::Endpoint::create(address.take(), 0);

    if (endpoint)
    {
        // Port zero asks a listener to obtain a port during binding.
        // It is not a usable remote port for connect().
    }
}
```

See [addresses and endpoints](/docs/domains/network/addresses-and-endpoints/) for endpoint validation and the [loopback exchange](/docs/domains/network/getting-started/) for an assigned port.

## Source code

- [Address.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L385)
- [Address.cpp: endpoint construction](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Address.cpp#L54)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
