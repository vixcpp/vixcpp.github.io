# vix::tls::PeerIdentityKind

**Header:** `<vix/tls/TlsConfig.hpp>`

Selects DNS-name or numeric-IP certificate identity validation.

```cpp
enum class PeerIdentityKind { dns_name, ip_address };
```

### dns_name

Validate a DNS subject alternative name using the configured reference name.

### ip_address

Validate a numeric IP address subject alternative name.

## Source code

- [TlsConfig.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp)
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp)

## Related documentation

- [TLS configuration](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — protocol version context.
