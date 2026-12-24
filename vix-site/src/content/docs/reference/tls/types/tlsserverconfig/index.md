# vix::tls::TlsServerConfig

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Validated, copyable server TLS configuration. It owns shared provider context state loaded from certificate and private-key files and is passed to `TlsChannel::create_server()` before the handshake.

## Public interface and members

The public declarations are shown below. Internal provider state is omitted.

```cpp
class TlsServerConfig final
{
public:
    static vix::Result<TlsServerConfig> create(TlsServerOptions);

    TlsServerConfig(const TlsServerConfig &) noexcept = default;
    TlsServerConfig(TlsServerConfig &&) noexcept = default;
    TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;
    TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;

private:
    // Provider state is private.
};
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsServerConfig> create(TlsServerOptions);`](#create) | Takes server options by value, validates paths and version bounds, loads PEM certificate and key material, and checks that the key matches the certificate. It does not accept a connection or perform a handshake. |
| [`TlsServerConfig(const TlsServerConfig &) noexcept = default;`](#copy-constructor) | Shares immutable context state. |
| [`TlsServerConfig(TlsServerConfig &&) noexcept = default;`](#move-constructor) | Transfers a shared context handle. |
| [`TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;`](#copy-assignment) | Replaces this handle with another shared context. |
| [`TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;`](#move-assignment) | Moves another shared context handle here. |

### Create

```cpp
static vix::Result<TlsServerConfig> create(TlsServerOptions);
```

Takes server options by value, validates paths and version bounds, loads PEM certificate and key material, and checks that the key matches the certificate. It does not accept a connection or perform a handshake.

### Copy Constructor

```cpp
TlsServerConfig(const TlsServerConfig &) noexcept = default;
```

Shares immutable context state.

### Move Constructor

```cpp
TlsServerConfig(TlsServerConfig &&) noexcept = default;
```

Transfers a shared context handle.

### Copy Assignment

```cpp
TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;
```

Replaces this handle with another shared context.

### Move Assignment

```cpp
TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;
```

Moves another shared context handle here.

## Contract

`create()` requires nonempty certificate-chain and private-key paths, matching PEM material, and a valid version range. It returns `invalid_configuration` for rejected options or credential loading, `backend_failure` for provider setup failure, and `resource_limit` for a handled allocation failure. A successful configuration does not authenticate a client; the public server options do not require client certificates.

Copies share the same provider context. The public API has no mutator for it. A moved-from handle remains assignable and destructible but cannot be used to create a channel until assigned a valid configuration. Assignment while another thread accesses the same handle requires application synchronization. Channels retain the provider context they need. Replacing certificate or key files does not rotate an existing context or session.

## Security considerations

The certificate chain and matching private key are loaded during creation. A successful load does not prove that a client trusts the chain or accepts its identity. The public API offers no automatic reload or client-certificate authentication. Rotate credentials by constructing a new configuration and using it for new channels; coordinate retirement of existing sessions separately.

## Ownership and thread safety

Copy and move construction and assignment are explicitly `noexcept`; destruction is implicit. Copies share immutable provider context state; a channel retains what it needs after the config handle is destroyed. A moved-from handle can be destroyed or assigned, but cannot create a channel until restored. Independent copies may be read concurrently; assigning to one handle during use of that same handle requires synchronization.

## Platform availability

Credential loading and permission behavior depend on the host and linked OpenSSL build. The factory requires a TLS-capable native SDK and accessible PEM files.

## Example

Given `TlsServerOptions options` with a matching PEM certificate chain and key:

```cpp
auto created = vix::tls::TlsServerConfig::create(options);

if (created)
{
    vix::tls::TlsServerConfig config = created.take();
    vix::tls::TlsServerConfig shared = config;
}
```

Check a failed result before accepting connections. Copies share the loaded context state; see [configuration and trust](/docs/domains/tls/configuration-and-trust/).

## Source code

- [TlsConfig.hpp: public declaration](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L75-L89)
- [TlsConfig.cpp: configuration creation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L171-L207)

## Related documentation

- [TLS concepts](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
- [TlsServerOptions](/docs/reference/tls/types/tlsserveroptions/)
- [TlsChannel](/docs/reference/tls/types/tlschannel/)
- [TLS error identities](/docs/reference/tls/errors/)
