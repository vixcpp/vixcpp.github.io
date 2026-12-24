# vix::tls::TlsClientOptions

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Client trust, reference identity, SNI and version policy.

## Public declaration and members

```cpp
struct TlsClientOptions
{
    PeerIdentity expected_peer;
    std::optional<std::string> ca_file;
    bool use_system_trust{true};
    std::optional<std::string> server_name;
    TlsVersion minimum_version{TlsVersion::tls_1_2};
    TlsVersion maximum_version{TlsVersion::tls_1_3};
};
```

| Member | Observable contract |
| --- | --- |
| [`PeerIdentity expected_peer;`](#expected-peer) | Required; DNS or numeric IP reference identity verified during handshake. |
| [`std::optional<std::string> ca_file;`](#ca-file) | Optional PEM CA file; supplements default roots when enabled or supplies private roots alone. |
| [`bool use_system_trust{true};`](#use-system-trust) | Loads OpenSSL default verify paths by default; false requires ca_file. |
| [`std::optional<std::string> server_name;`](#server-name) | Optional DNS SNI; defaults to expected DNS identity and never replaces verification. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Minimum negotiated version; default TLS 1.2. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Maximum negotiated version; default TLS 1.3. |

### Expected peer

```cpp
PeerIdentity expected_peer;
```

Required; DNS or numeric IP reference identity verified during handshake.

### CA file

```cpp
std::optional<std::string> ca_file;
```

Optional PEM CA file; supplements default roots when enabled or supplies private roots alone.

### Use system trust

```cpp
bool use_system_trust{true};
```

Loads OpenSSL default verify paths by default; false requires ca_file.

### Server name

```cpp
std::optional<std::string> server_name;
```

Optional DNS SNI; defaults to expected DNS identity and never replaces verification.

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

This structure owns its strings and may be copied or moved. `TlsClientConfig::create()` takes it by value, validates the expected identity and version range, then loads the configured trust sources. An empty default expected identity, malformed DNS or IP value, absent trust source, reversed version range, or unusable CA file produces [`invalid_configuration`](/docs/reference/tls/errors/invalid_configuration/). The optional CA file is loaded at creation; it is not reloaded for existing configurations.

The expected identity controls certificate verification. `server_name` controls SNI and must be a valid DNS name when supplied. The default SNI is the expected DNS identity; an IP identity does not automatically become SNI. Disabling system trust requires an explicit CA file. Configuration creation can fail before any transport connection or handshake occurs.

## Security considerations

The defaults enable OpenSSL default trust locations but leave `expected_peer.value` empty, so a default option object cannot form a valid client configuration. Setting `use_system_trust = false` requires `ca_file`; it does not disable verification. An explicit SNI value does not replace the expected identity. Do not load a CA file received from the unauthenticated peer as a repair for verification failure.

## Ownership and thread safety

This value struct owns its optional strings and supports ordinary implicit copy, move and destruction. `create()` takes it by value and builds a separate provider context. Synchronize mutation of the same options object across threads; independent copies can be prepared separately.

## Platform availability

System default verify paths depend on the linked OpenSSL build and host packaging. The selected trust store is not promised to be identical on Linux, macOS and Windows. A load failure is reported at configuration creation.

## Example

To trust a particular CA file and verify a DNS identity:

```cpp
vix::tls::TlsClientOptions options;
options.expected_peer = {
    vix::tls::PeerIdentityKind::dns_name,
    "peer.example"
};
options.ca_file = "certs/ca.pem";
options.use_system_trust = false;

auto config = vix::tls::TlsClientConfig::create(std::move(options));
```

Check `config` before accessing its value. The CA path must refer to trusted material that exists when `create()` runs. See [configuration and trust](/docs/domains/tls/configuration-and-trust/).

## Source code

- [TlsConfig.hpp, lines 35–49](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L35-L49) declares the fields and defaults.
- [TlsConfig.cpp, lines 117–168](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L168) validates options and creates the provider context.

## Related documentation

- [TLS concepts](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
- [TlsClientConfig](/docs/reference/tls/types/tlsclientconfig/)
- [PeerIdentity](/docs/reference/tls/types/peeridentity/)
- [TlsVersion](/docs/reference/tls/enums/tlsversion/)
