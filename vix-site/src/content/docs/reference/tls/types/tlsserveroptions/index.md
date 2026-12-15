# vix::tls::TlsServerOptions

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Server PEM certificate/key files and version policy.

## Public declaration and members

```cpp
struct TlsServerOptions;
```

| Member | Observable contract |
| --- | --- |
| [`std::string certificate_chain_file;`](#certificate-chain-file) | Required PEM certificate chain path; contents loaded during config creation. |
| [`std::string private_key_file;`](#private-key-file) | Required PEM private-key path; key must match leaf certificate. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Minimum negotiated version; default TLS 1.2. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Maximum negotiated version; default TLS 1.3. |

### Certificate_Chain_File

```cpp
std::string certificate_chain_file;
```

Required PEM certificate chain path; contents loaded during config creation.

### Private_Key_File

```cpp
std::string private_key_file;
```

Required PEM private-key path; key must match leaf certificate.

### Minimum_Version

```cpp
TlsVersion minimum_version{TlsVersion::tls_1_2};
```

Minimum negotiated version; default TLS 1.2.

### Maximum_Version

```cpp
TlsVersion maximum_version{TlsVersion::tls_1_3};
```

Maximum negotiated version; default TLS 1.3.

## Contract

Certificate and key are loaded from PEM files at config creation. The public API does not request client certificates or expose an encrypted-key password callback.

## Example

See the complete [authenticated loopback example](/docs/domains/tls/getting-started/) and the [configuration and trust chapter](/docs/domains/tls/configuration-and-trust/).

## Source code

- [TlsConfig.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp)
- [TLS implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp)
- [Channel lifecycle implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp)

## Related documentation

- [TLS concepts](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
- [Network operations](/docs/reference/network/types/operation/)
- [Standard completion](/docs/reference/standard/types/completion/)

## Specifications and external references

- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — underlying provider behavior.
