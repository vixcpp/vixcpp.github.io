# HTTP functions

The entries below are the explicit installed public HTTP declarations. Internal parser and transport state types are implementation details.

- [`vix::http::exchange`](/docs/reference/http/functions/exchange/)
- [`vix::http::accept`](/docs/reference/http/functions/accept/)
- [`vix::http::accept_persistent`](/docs/reference/http/functions/accept_persistent/)
- [`vix::http::https_exchange`](/docs/reference/http/functions/https_exchange/)
- [`vix::http::https_handshake`](/docs/reference/http/functions/https_handshake/)
- [`vix::http::https_accept`](/docs/reference/http/functions/https_accept/)
- [`vix::http::https_handshake_persistent`](/docs/reference/http/functions/https_handshake_persistent/)


## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
