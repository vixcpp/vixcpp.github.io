# vix::tls::TlsClientConfig

**Header:** `<vix/tls/TlsConfig.hpp>` · **Namespace:** `vix::tls`

Copyable immutable shared client context after validated construction.

## Public declaration and members

```cpp
class TlsClientConfig;
```

| Member | Observable contract |
| --- | --- |
| [`static vix::Result<TlsClientConfig> create(TlsClientOptions);`](#create) | Validates identity, trust and versions; loads OpenSSL context or returns an Error. |
| [`TlsClientConfig(const TlsClientConfig &) noexcept = default;`](#copy-constructor) | Shares immutable context state. |
| [`TlsClientConfig(TlsClientConfig &&) noexcept = default;`](#move-constructor) | Transfers a shared context handle. |
| [`TlsClientConfig &operator=(const TlsClientConfig &) noexcept = default;`](#copy-assignment) | Replaces this handle with another shared context. |
| [`TlsClientConfig &operator=(TlsClientConfig &&) noexcept = default;`](#move-assignment) | Moves another shared context handle here. |

### Create

```cpp
static vix::Result<TlsClientConfig> create(TlsClientOptions);
```

Validates identity, trust and versions; loads OpenSSL context or returns an Error.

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

The context state is immutable through the public API and shared by copies. Existing channels keep the state they need. Destruction follows the compiler-generated public destructor and releases one shared reference.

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
