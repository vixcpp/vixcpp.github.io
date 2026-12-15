# vix::tls::PeerIdentity

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Owned reference identity selected by the client for peer certificate verification. The network destination and optional SNI name are separate values.

## Public declaration and members

```cpp
struct PeerIdentity
{
    PeerIdentityKind kind{PeerIdentityKind::dns_name};
    std::string value;
};
```

| Member | Observable contract |
| --- | --- |
| [`PeerIdentityKind kind{PeerIdentityKind::dns_name};`](#kind) | Selects DNS or IP verification; the default is DNS. |
| [`std::string value;`](#value) | Reference identity owned by this structure. It must be a valid DNS name or numeric IP address, according to `kind`, before client configuration creation. |

### Kind

```cpp
PeerIdentityKind kind{PeerIdentityKind::dns_name};
```

Selects DNS or IP verification; the default is DNS.

### Value

```cpp
std::string value;
```

Reference identity owned by this structure. It must be a valid DNS name or numeric IP address, according to `kind`, before client configuration creation.

## Contract

The structure owns its string and can be copied or moved using ordinary C++ value semantics. `TlsClientConfig::create()` validates the value and copies or moves it into provider configuration. The handshake performs the configured certificate check; construction of this value performs no network or cryptographic operation. An empty default value is invalid for client configuration creation.

## Example

For a certificate whose DNS Subject Alternative Name is `peer.example`, supply that DNS name as the reference identity:

```cpp
vix::tls::PeerIdentity peer{
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
```

This value does not perform verification. Pass it as `TlsClientOptions::expected_peer` when creating a client configuration. See [certificates and identity](/docs/domains/tls/certificates-and-identity/).

## Source code

- [TlsConfig.hpp, lines 29–33](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp#L29-L33) declares the value type.
- [TlsConfig.cpp, lines 28–73 and 117–158](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp#L28-L158) validates and stores the reference identity.

## Related documentation

- [TLS concepts](/docs/domains/tls/certificates-and-identity/)
- [TLS API reference](/docs/reference/tls/)
- [PeerIdentityKind](/docs/reference/tls/enums/peeridentitykind/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
