# vix::http::https_handshake_persistent

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<PersistentServerSession>>
https_handshake_persistent(vix::network::Provider &,
                           vix::network::TcpConnection &&,
                           const vix::tls::TlsServerConfig &,
                           ServerOptions = {});
```

## Parameters and outcome

`connection` must be an accepted TCP connection owned by `provider`. Preparation checks provider identity and copies `tls` and `options`. A preparation error leaves the connection with the caller; success transfers it to a lazy operation. Awaiting performs a server-side TLS handshake, then yields a serial HTTP/1.1 [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) on success. The handshake deadline is capped at 30 seconds from preparation; subsequent session operations have their own finite defaults.

## Ownership and lifetime

The operation owns the transferred connection. A successful session owns the TLS channel and transport, retaining any surplus HTTP input for later serial exchanges. Handshake failure, cancellation, or deadline expiry retires the transferred transport. This interface does not authenticate clients. Do not destroy a started operation awaiter before completion.

## Example

Here `connection` was already accepted from `provider`. The fragment requires `<utility>`. Check `pending` before awaiting its operation or treating `connection` as moved from.

```cpp
auto pending = vix::http::https_handshake_persistent(
    provider, std::move(connection), server_config);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L63): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
