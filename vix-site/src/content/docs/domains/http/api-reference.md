# HTTP API reference

The [HTTP API reference](/docs/reference/http/) indexes the explicit public declarations installed in `<vix/http/Http.hpp>` and `<vix/http/Https.hpp>`. It covers owned messages and limits, one-shot operations, serial persistent sessions, HTTPS composition and the five public runtime error identities. Each type page lists its fields and operations with stable member anchors.

The HTTP/1.1 parser and serializer are implementation components; they are reached through exchange and session operations rather than callable public parser functions. An internal error classification may still appear in a returned `Error`. The conceptual chapters explain protocol behavior, ownership and failure conditions that cannot be inferred from signatures alone.

- [Types](/docs/reference/http/types/)
- [Functions](/docs/reference/http/functions/)
- [Error identities](/docs/reference/http/errors/)

## Source code

- [Public HTTP header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — messages, sessions and operations.
- [Public HTTPS header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp) — TLS composition.
- [HTTP API implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — validation, snapshots and one-shot progression.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [Protocol model](/docs/domains/http/protocol-model/)
- [Messages and headers](/docs/domains/http/messages-and-headers/)
- [Framing and limits](/docs/domains/http/framing-and-limits/)
- [TLS Domain](/docs/domains/tls/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
