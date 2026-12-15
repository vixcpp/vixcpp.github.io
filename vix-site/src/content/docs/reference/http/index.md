# HTTP API reference

This reference covers every explicit public identity in `<vix/http/Http.hpp>` and `<vix/http/Https.hpp>` at audited source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The HTTP/1.1 parser, serializers, private transport lease and operation state are implementation components, not standalone public APIs.

- [Types](/docs/reference/http/types/)
- [Functions](/docs/reference/http/functions/)
- [Runtime error identities](/docs/reference/http/errors/)

A message value owns its fields and body. Its public operation validates and snapshots it before starting Network work. See [messages and headers](/docs/domains/http/messages-and-headers/) and [framing and limits](/docs/domains/http/framing-and-limits/) for the protocol contract.

## General C++ and operation rules

Message and options values contain ordinary `std::string` and `std::vector` members; copying or growing them can allocate and can throw under normal C++ rules. A returned `Result` reports checked preparation failures, and a started `network::Operation` reports terminal success, failure or cancellation through `Completion`. The API does not promise that every possible C++ allocation or user callback failure is converted into a runtime `Error`. Only operations explicitly declared `noexcept` carry that language-level guarantee.

Session handles are move-only. Their internal state can be retained by started operations, but the caller must synchronize concurrent access to the same public handle and keep any borrowed streaming read buffer alive until terminal completion. Resource limits apply per message or operation, not to total process memory or session count. See [ownership and concurrency](/docs/domains/http/ownership-and-concurrency/) and [framing and limits](/docs/domains/http/framing-and-limits/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): supported interface.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): plain HTTP operations.
- [Https.hpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): TLS composition interfaces.
- [HttpsApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): HTTPS operations.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
