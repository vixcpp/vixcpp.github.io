# vix::tls::TlsClientConfig

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Validated, copyable client TLS configuration. It owns shared provider context state and is passed to `TlsChannel::create_client()` before the handshake. The configuration is not itself a connection or an authenticated session.

## Public interface and members

The public declarations are shown below. Internal provider state is omitted.

```cpp
class TlsClientConfig final
{
public:
    static vix::Result<TlsClientConfig> create(TlsClientOptions);

    TlsClientConfig(const TlsClientConfig &) noexcept = default;
    TlsClientConfig(TlsClientConfig &&) noexcept = default;
    TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;
    TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;

private:
    // Provider state is private.
};
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsClientConfig> create(TlsClientOptions);`](#create) | Consumes or copies options passed by value, validates identity, trust sources and version bounds, then creates a provider context. It does not connect to a peer or verify a certificate. |
| [`TlsClientConfig(const TlsClientConfig &) noexcept = default;`](#copy-constructor) | Shares immutable context state. |
| [`TlsClientConfig(TlsClientConfig &&) noexcept = default;`](#move-constructor) | Transfers a shared context handle. |
| [`TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;`](#copy-assignment) | Replaces this handle with another shared context. |
| [`TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;`](#move-assignment) | Moves another shared context handle here. |

### Create

```cpp
static vix::Result<TlsClientConfig> create(TlsClientOptions);
```

Consumes or copies options passed by value, validates identity, trust sources and version bounds, then creates a provider context. It does not connect to a peer or verify a certificate.

### Copy Constructor

```cpp
TlsClientConfig(const TlsClientConfig &) noexcept = default;
```

Shares immutable context state.

### Move Constructor

```cpp
TlsClientConfig(TlsClientConfig &&) noexcept = default;
```

Transfers a shared context handle.

### Copy Assignment

```cpp
TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;
```

Replaces this handle with another shared context.

### Move Assignment

```cpp
TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;
```

Moves another shared context handle here.

## Contract

`create()` requires a valid expected DNS or numeric IP identity and a usable trust source. It returns `invalid_configuration` for rejected options or trust loading, `backend_failure` for provider setup failure, and `resource_limit` for a handled allocation failure. A successful result owns an initialized provider context; it does not establish peer authentication.

Copies share the same context state. The public API has no mutator for that state. A moved-from handle remains assignable and destructible but cannot be used to create a channel until assigned a valid configuration. Assignment to one handle while another thread accesses that same handle requires application synchronization. A channel created from a configuration retains the provider context it needs; releasing the configuration handle does not itself terminate that channel. Replacing trust files does not update existing contexts.

## Security considerations

Creation loads the configured roots and validates syntax, but does not authenticate a peer. Reuse one valid configuration for several independent channels when the same trust and identity policy is intended. A copied handle shares the context; changing an external CA file does not change that context. Create a new configuration for trust rotation and establish new channels as appropriate.

## Ownership and thread safety

Copy and move construction and assignment are explicitly `noexcept`; destruction is implicit. Each live copy shares immutable provider context state. A channel retains the context it needs after the config handle is destroyed. A moved-from handle may be destroyed or assigned, but channel creation rejects it as invalid. Independent copies may be read concurrently; mutation of one handle by assignment while another thread uses that same handle needs synchronization.

## Platform availability

This factory requires the TLS SDK component and a usable OpenSSL provider. Default trust paths and CA-file accessibility depend on deployment; successful creation is not a cross-platform certificate qualification.

## Example

Given configured `TlsClientOptions options`, create a context and copy its handle for another connection:

```cpp
auto created = vix::tls::TlsClientConfig::create(options);

if (created)
{
    vix::tls::TlsClientConfig config = created.take();
    vix::tls::TlsClientConfig shared = config;
}
```

Both handles refer to the same immutable context state. Handle creation does not perform a handshake; see [configuration and trust](/docs/domains/tls/configuration-and-trust/).

## Source code

- [TlsConfig.hpp: public declaration](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/TlsConfig.hpp#L59-L73)
- [TlsConfig.cpp: configuration creation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L168)

## Related documentation

- [TLS concepts](/docs/domains/tls/configuration-and-trust/)
- [TLS API reference](/docs/reference/tls/)
- [TlsClientOptions](/docs/reference/tls/types/tlsclientoptions/)
- [TlsChannel](/docs/reference/tls/types/tlschannel/)
- [TLS error identities](/docs/reference/tls/errors/)
