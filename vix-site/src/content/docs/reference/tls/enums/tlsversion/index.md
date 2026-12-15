# vix::tls::TlsVersion

**Header:** `<vix/tls/TlsConfig.hpp>`

Only public protocol version bounds.

```cpp
enum class TlsVersion { tls_1_2, tls_1_3 };
```

### tls_1_2

TLS 1.2 bound.

### tls_1_3

TLS 1.3 bound.

## Source code

- [TlsConfig.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp)
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp)

## Related documentation

- [TLS configuration](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — protocol version context.
