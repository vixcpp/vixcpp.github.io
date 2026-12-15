# vix::http::https_handshake

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<HttpsServerSession>> https_handshake(vix::network::Provider &, vix::network::TcpConnection &&, const vix::tls::TlsServerConfig &, ServerOptions = {});
```

Claims an already accepted matching-provider TCP connection when preparation succeeds, completes TLS negotiation and returns one-request HTTPS session.

## Parameters and outcomes

`provider` must own the already accepted rvalue `connection`; `tls` supplies the server certificate/key context, while `options` supplies admission cancellation/deadline and budgets. Preparation rejects a mismatched provider and leaves the connection with the caller on failure. A successfully returned lazy operation takes the connection; do not use the moved-from handle. Its started handshake returns a one-request `HttpsServerSession` only after TLS negotiation succeeds. The effective absolute deadline is at most 30 seconds, shortened by an earlier caller deadline. Server-side handshake does not authenticate a client with this public TLS API.

## Ownership and limitations

Client request values are validated and copied before the operation is returned. Session operations retain their state until terminal completion. Providers and accepted connections follow the Network ownership rules. The caller must not destroy a started operation's awaiter before completion. A deadline or cancellation can leave a remote exchange partially transmitted; do not blindly retry side-effecting requests.

## Example

See the [complete HTTP exchange](/docs/domains/http/getting-started/) and [sessions and execution](/docs/domains/http/sessions-and-execution/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp) — supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp) — validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
