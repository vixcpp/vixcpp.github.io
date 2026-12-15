# vix::tls::TlsServerConfig

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Copyable immutable shared server context after PEM credential validation.

## Public declaration and members

```cpp
class TlsServerConfig;
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsServerConfig> create(TlsServerOptions);`](#create) | Validates paths and versions; loads matching PEM certificate and key. |
| [`TlsServerConfig(const TlsServerConfig &) noexcept = default;`](#copy-constructor) | Shares immutable context state. |
| [`TlsServerConfig(TlsServerConfig &&) noexcept = default;`](#move-constructor) | Transfers a shared context handle. |
| [`TlsServerConfig &operator=(const TlsServerConfig &) noexcept = default;`](#copy-assignment) | Replaces this handle with another shared context. |
| [`TlsServerConfig &operator=(TlsServerConfig &&) noexcept = default;`](#move-assignment) | Moves another shared context handle here. |

### Create

```cpp
static vix::Result<TlsServerConfig> create(TlsServerOptions);
```

Validates paths and versions; loads matching PEM certificate and key.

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

The context state is immutable through the public API and shared by copies. Replacing a file does not rotate an existing context. Destruction follows the compiler-generated public destructor.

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
