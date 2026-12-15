# vix::http::https_accept

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<HttpsServerSession>>
https_accept(vix::network::Provider &, vix::network::TcpListener &,
             const vix::tls::TlsServerConfig &, ServerOptions = {});
```

## Parameters and outcome

`provider` must own `listener`. `tls` supplies the server certificate and key configuration; `options` supplies operation policy and message limits. Preparation copies configuration into a lazy operation. Awaiting it accepts TCP and completes a server-side TLS handshake before returning a one-request [`HttpsServerSession`](/docs/reference/http/types/httpsserversession/). The effective deadline is the earlier of the caller deadline and 30 seconds from preparation. Failure or cancellation during handshake retires the accepted transport.

## Ownership and lifetime

Keep the listener and provider available while the accept is pending. The completed session owns the TLS channel and accepted TCP transport. The server handshake presents its credential; this public interface does not authenticate client certificates. The caller must manage admission and resource limits. Do not destroy a started operation awaiter before completion.

## Example

Here `server_config` is a valid TLS server configuration and `provider` owns `listener`. The returned operation must be awaited before a session exists.

```cpp
auto admission = vix::http::https_accept(provider, listener, server_config);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L57): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
