# vix::tls::TlsServerOptions

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Server PEM certificate/key files and version policy.

## Public declaration and members

```cpp
struct TlsServerOptions
{
    std::string certificate_chain_file;
    std::string private_key_file;
    TlsVersion minimum_version{TlsVersion::tls_1_2};
    TlsVersion maximum_version{TlsVersion::tls_1_3};
};
```

| Member | Observable contract |
| --- | --- |
| [`std::string certificate_chain_file;`](#certificate-chain-file) | Required PEM certificate chain path; contents loaded during config creation. |
| [`std::string private_key_file;`](#private-key-file) | Required PEM private-key path; key must match leaf certificate. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Minimum negotiated version; default TLS 1.2. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Maximum negotiated version; default TLS 1.3. |

### Certificate chain file

```cpp
std::string certificate_chain_file;
```

Required PEM certificate chain path; contents loaded during config creation.

### Private key file

```cpp
std::string private_key_file;
```

Required PEM private-key path; key must match leaf certificate.

### Minimum version

```cpp
TlsVersion minimum_version{TlsVersion::tls_1_2};
```

Minimum negotiated version; default TLS 1.2.

### Maximum version

```cpp
TlsVersion maximum_version{TlsVersion::tls_1_3};
```

Maximum negotiated version; default TLS 1.3.

## Contract

This value owns its path strings and may be copied or moved. `TlsServerConfig::create()` takes it by value, validates nonempty paths and the protocol version range, loads the PEM certificate chain and private key, and checks that the key matches the certificate. A failed load or mismatch returns [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). File replacement after configuration creation does not update an existing context.

The public server options do not expose client-certificate requirements, client trust configuration, or an encrypted-key password callback. Protect the key file independently; the API does not establish secure erasure of key material.

## Security considerations

Both credential paths default to empty and must name usable files when creating a configuration. The certificate chain must be appropriate for the server identity clients will verify, and the PEM private key must match it. Loading succeeds before any remote client accepts the certificate. The API does not request client certificates and does not expose a key-password callback.

## Ownership and thread safety

The structure owns both path strings and has ordinary implicit value operations. `TlsServerConfig::create()` receives it by value and loads the files synchronously; subsequent changes to the files do not update an existing configuration. Synchronize mutation of one options instance across threads.

## Example

The server supplies a certificate chain and its matching private key:

```cpp
vix::tls::TlsServerOptions options;
options.certificate_chain_file = "certs/server-chain.pem";
options.private_key_file = "certs/server-key.pem";

auto config = vix::tls::TlsServerConfig::create(std::move(options));
```

Check `config` before use. The files are loaded when `create()` runs; keep the private key outside version control. See [configuration and trust](/docs/domains/tls/configuration-and-trust/).

## Source code

- [TlsConfig.hpp, lines 51–57](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp#L51-L57) declares the fields and defaults.
- [TlsConfig.cpp, lines 171–207](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp#L171-L207) validates paths, loads credentials, and creates the context.

## Related documentation

- [TLS concepts](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
- [TlsServerConfig](/docs/reference/tls/types/tlsserverconfig/)
- [TlsVersion](/docs/reference/tls/enums/tlsversion/)
