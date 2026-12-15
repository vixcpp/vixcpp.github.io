# vix::tls::PeerIdentity

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Reference identity selected by the client: DNS or numeric IP.

## Public declaration and members

```cpp
struct PeerIdentity;
```

| Member | Observable contract |
| --- | --- |
| [`PeerIdentityKind kind{PeerIdentityKind::dns_name};`](#kind) | Selects DNS or IP verification; the default is DNS. |
| [`std::string value;`](#value) | Required nonempty reference identity; owned by the options value. |

### Kind

```cpp
PeerIdentityKind kind{PeerIdentityKind::dns_name};
```

Selects DNS or IP verification; the default is DNS.

### Value

```cpp
std::string value;
```

Required nonempty reference identity; owned by the options value.

## Contract

The value is owned by the containing options object. DNS and IP modes select distinct OpenSSL checks; construction of this struct alone performs no verification.

## Example

See the complete [authenticated loopback example](/docs/domains/tls/getting-started/) and the [certificates and identity chapter](/docs/domains/tls/certificates-and-identity/).

## Source code

- [TlsConfig.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp)
- [TLS implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp)
- [Channel lifecycle implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp)

## Related documentation

- [TLS concepts](/docs/domains/tls/certificates-and-identity/)
- [TLS API reference](/docs/reference/tls/)
- [Network operations](/docs/reference/network/types/operation/)
- [Standard completion](/docs/reference/standard/types/completion/)

## Specifications and external references

- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — underlying provider behavior.
