# vix::tls::TlsClientOptions

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Client trust, reference identity, SNI and version policy.

## Public declaration and members

```cpp
struct TlsClientOptions;
```

| Member | Observable contract |
| --- | --- |
| [`PeerIdentity expected_peer;`](#expected-peer) | Required; DNS or numeric IP reference identity verified during handshake. |
| [`std::optional<std::string> ca_file;`](#ca-file) | Optional PEM CA file; supplements default roots when enabled or supplies private roots alone. |
| [`bool use_system_trust{true};`](#use-system-trust) | Loads OpenSSL default verify paths by default; false requires ca_file. |
| [`std::optional<std::string> server_name;`](#server-name) | Optional DNS SNI; defaults to expected DNS identity and never replaces verification. |
| [`TlsVersion minimum_version{TlsVersion::tls_1_2};`](#minimum-version) | Minimum negotiated version; default TLS 1.2. |
| [`TlsVersion maximum_version{TlsVersion::tls_1_3};`](#maximum-version) | Maximum negotiated version; default TLS 1.3. |

### Expected_Peer

```cpp
PeerIdentity expected_peer;
```

Required; DNS or numeric IP reference identity verified during handshake.

### Ca_File

```cpp
std::optional<std::string> ca_file;
```

Optional PEM CA file; supplements default roots when enabled or supplies private roots alone.

### Use_System_Trust

```cpp
bool use_system_trust{true};
```

Loads OpenSSL default verify paths by default; false requires ca_file.

### Server_Name

```cpp
std::optional<std::string> server_name;
```

Optional DNS SNI; defaults to expected DNS identity and never replaces verification.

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

An empty default expected identity is invalid at config creation. The factory copies/consumes the values and returns invalid_configuration for malformed identity, missing trust source or invalid version bounds.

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
