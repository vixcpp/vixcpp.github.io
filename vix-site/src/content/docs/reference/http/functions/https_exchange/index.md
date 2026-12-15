# vix::http::https_exchange

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<Response>> https_exchange(vix::network::Provider &, const vix::network::Endpoint &, const Request &, const vix::tls::TlsClientConfig &, ExchangeOptions = {});
```

One-shot HTTP exchange over authenticated TLS. Requires explicit client trust and expected identity in its TLS config; never falls back to plaintext.

## Parameters and outcomes

`provider` drives TCP and TLS work, `endpoint` selects the numeric destination, `request` is a supported HTTP/1.1 message, and `tls` is a client configuration with trust and expected identity. `options` supplies cancellation, the deadline and budgets. Preparation validates and snapshots the request. After starting, the operation connects TCP, performs a verified TLS handshake, sends HTTP and parses one complete explicitly framed final response. The effective absolute deadline is at most 30 seconds from preparation. It never falls back to plaintext. A valid 4xx/5xx response remains a successful operation; TLS authentication failure is not an HTTP status.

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
