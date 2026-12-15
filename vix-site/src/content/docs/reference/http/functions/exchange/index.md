# vix::http::exchange

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<Response>> exchange(
    vix::network::Provider &, const vix::network::Endpoint &,
    const Request &, ExchangeOptions = {});
```

## Parameters and outcome

`provider` drives the operation; `endpoint` is the numeric TCP destination and does not generate the HTTP `Host` field. `request` must be a supported HTTP/1.1 message. Preparation validates and serializes a snapshot of it, returning an error before any connection attempt when invalid or oversized. Awaiting the returned operation connects, transmits one request, parses one complete final response, and retires the transport. The effective deadline is the earlier of the caller deadline and 30 seconds from preparation. A valid 4xx or 5xx response is a successful HTTP operation carrying that status.

## Ownership and lifetime

The operation owns the request snapshot, so the caller may change or destroy the original after successful preparation. Keep the provider available until completion. An interrupted exchange may have transmitted some or all request bytes; absence of a response does not establish that the peer did nothing. Do not retry an effectful request solely because the operation failed. A started operation awaiter must live until completion.

## Example

Here `endpoint` is a previously constructed Network endpoint. Preparation snapshots `request`; awaiting `prepared.take()` starts the exchange after confirming that `prepared` contains an operation.

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
auto prepared = vix::http::exchange(provider, endpoint, request);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L194): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
