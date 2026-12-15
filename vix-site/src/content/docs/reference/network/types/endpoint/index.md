# vix::network::Endpoint

**Header:** `<vix/network/Address.hpp>` · **Namespace:** `vix::network`

Value combining an Address and a 16-bit TCP port; construction performs no network I/O.

## Public declaration and members

```cpp
class Endpoint;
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

The object owns its address and port data. Ordinary compiler-generated copy and move operations copy or transfer the value; no socket is owned. `Endpoint::address()` is the one borrowed reference in this pair and must not outlive its Endpoint. Parsing and formatting do not resolve a hostname or establish connectivity.


## Example

[Numeric endpoint validation](/docs/domains/network/addresses-and-endpoints/) creates an endpoint with port zero; the [loopback exchange](/docs/domains/network/getting-started/) obtains the assigned port.

## Source code

- [Address.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp)
- [Network.cpp — public operation implementations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp — operation progression and shutdown](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
