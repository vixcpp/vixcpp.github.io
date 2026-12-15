# HTTP error identities

The entries below are the explicit installed public HTTP declarations. Internal parser and transport state types are implementation details.

- [`vix::http::invalid_message`](/docs/reference/http/errors/invalid_message/)
- [`vix::http::message_too_large`](/docs/reference/http/errors/message_too_large/)
- [`vix::http::invalid_session_state`](/docs/reference/http/errors/invalid_session_state/)
- [`vix::http::unsupported_message`](/docs/reference/http/errors/unsupported_message/)
- [`vix::http::invalid_transport_provider`](/docs/reference/http/errors/invalid_transport_provider/)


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
