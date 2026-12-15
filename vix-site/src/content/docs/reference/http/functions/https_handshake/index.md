# vix::http::https_handshake

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<HttpsServerSession>>
https_handshake(vix::network::Provider &, vix::network::TcpConnection &&,
                const vix::tls::TlsServerConfig &, ServerOptions = {});
```

## Parameters and outcome

`connection` must be an accepted TCP connection owned by `provider`. The preparation step checks provider identity and copies `tls` and `options`. If preparation fails, the caller retains the connection. On success, ownership transfers into a lazy operation and the moved-from connection must not be used. Awaiting the operation performs a server-side TLS handshake and returns a one-request [`HttpsServerSession`](/docs/reference/http/types/httpsserversession/) only after negotiation succeeds. The effective deadline is the earlier of the caller deadline and 30 seconds from preparation.

## Ownership and lifetime

The operation owns the transferred TCP connection; the completed session owns its TLS channel and underlying transport. Handshake failure, cancellation, or deadline expiry retires the transferred transport. This server-side interface does not authenticate clients. Do not destroy a started operation awaiter before completion.

## Example

Here `connection` was already accepted from `provider`. After successful preparation it is moved from; on preparation failure it remains with the caller. The fragment requires `<utility>` for `std::move`.

```cpp
auto pending = vix::http::https_handshake(
    provider, std::move(connection), server_config);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L51): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
