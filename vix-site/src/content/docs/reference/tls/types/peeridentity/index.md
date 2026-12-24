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

## Validation and security

The default-constructed value has an empty DNS name and is not a valid client reference identity. Assigning `kind` and `value` only constructs a value; `TlsClientConfig::create()` validates it. Choose the service identity from trusted application context before connecting. A numeric IP identity requires a matching IP SAN; a DNS identity requires a matching DNS SAN. A valid string does not establish a trusted certificate.

## Ownership and thread safety

The structure owns its `std::string` and has ordinary implicit value copy, move and destruction. Concurrent access to one mutable instance requires application synchronization. Configuration creation consumes or copies the value; no reference to the original string is retained as an application borrow.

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

- [TlsConfig.hpp, lines 29–33](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L29-L33) declares the value type.
- [TlsConfig.cpp, lines 28–73 and 117–158](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L28-L158) validates and stores the reference identity.

## Related documentation

- [TLS concepts](/docs/domains/tls/certificates-and-identity/)
- [TLS API reference](/docs/reference/tls/)
- [PeerIdentityKind](/docs/reference/tls/enums/peeridentitykind/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
