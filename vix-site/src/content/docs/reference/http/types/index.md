# HTTP types

The entries below are the explicit installed public HTTP declarations. Internal parser and transport state types are implementation details.

- [`vix::http::HeaderField`](/docs/reference/http/types/headerfield/)
- [`vix::http::Request`](/docs/reference/http/types/request/)
- [`vix::http::Response`](/docs/reference/http/types/response/)
- [`vix::http::StreamRequestHead`](/docs/reference/http/types/streamrequesthead/)
- [`vix::http::StreamBodyChunk`](/docs/reference/http/types/streambodychunk/)
- [`vix::http::Limits`](/docs/reference/http/types/limits/)
- [`vix::http::ExchangeOptions`](/docs/reference/http/types/exchangeoptions/)
- [`vix::http::ServerOptions`](/docs/reference/http/types/serveroptions/)
- [`vix::http::ServerSession`](/docs/reference/http/types/serversession/)
- [`vix::http::PersistentServerSession`](/docs/reference/http/types/persistentserversession/)
- [`vix::http::HttpsServerSession`](/docs/reference/http/types/httpsserversession/)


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
