# vix::http::https_exchange

**Header:** `<vix/http/Https.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Response>>
https_exchange(vix::network::Provider &, const vix::network::Endpoint &,
               const Request &, const vix::tls::TlsClientConfig &,
               ExchangeOptions = {});
```

## Parameters and outcome

`provider` drives the operation; `endpoint` selects the TCP destination. `request` must be a supported HTTP/1.1 message with its own `Host` field. `tls` supplies trust and expected peer identity. Preparation validates and snapshots the request and copies TLS configuration. Awaiting the returned operation connects, performs TLS negotiation and server authentication, transmits the request, parses one complete final response, and retires the transport. The effective deadline is the earlier of the caller deadline and 30 seconds from preparation. TLS failure does not fall back to plaintext. A valid 4xx or 5xx response remains a successful HTTP operation.

## Ownership and lifetime

The operation owns its request snapshot and copied TLS configuration. Keep the provider available until completion. Authentication must succeed before HTTP bytes are sent. An interruption after transmission leaves the remote outcome uncertain; retry decisions belong to the application. A started operation awaiter must live until completion.

## Example

Here `client_config` has an explicitly trusted authority and expected peer identity. `request` is a mutable `vix::http::Request`. The HTTP `Host` field does not substitute for TLS identity verification.

```cpp
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::https_exchange(
    provider, endpoint, request, client_config);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp#L39): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [HTTPS and security](/docs/domains/http/https-and-security/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
