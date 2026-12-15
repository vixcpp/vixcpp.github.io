# vix::http::https_accept

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<HttpsServerSession>> https_accept(vix::network::Provider &, vix::network::TcpListener &, const vix::tls::TlsServerConfig &, ServerOptions = {});
```

Accepts TCP and handshakes TLS, then returns one-request HTTPS session.

## Parameters and outcomes

`provider` must own `listener`. `tls` supplies server certificate/key configuration and `options` supplies cancellation/deadline and budgets. The lazy operation accepts TCP, handshakes TLS, then returns a one-request `HttpsServerSession`. The effective absolute deadline is at most 30 seconds from preparation. A failed or cancelled handshake retires its accepted transport. This convenience operation does not expose the accepted TCP handle separately; use `https_handshake()` if admission must be managed first.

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
