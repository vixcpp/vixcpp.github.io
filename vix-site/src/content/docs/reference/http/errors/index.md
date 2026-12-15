# HTTP error identities

These are the five public HTTP error identities declared in `<vix/http/Http.hpp>`. They identify library failures, not HTTP response status codes or Vix Toolchain diagnostics. Network and TLS failures can pass through HTTP operations with their original identities.

| Identity | Meaning |
| --- | --- |
| [`invalid_message`](/docs/reference/http/errors/invalid_message/) | Invalid, ambiguous, or incomplete HTTP message. |
| [`message_too_large`](/docs/reference/http/errors/message_too_large/) | A message or section exceeded an applicable limit. |
| [`invalid_session_state`](/docs/reference/http/errors/invalid_session_state/) | A session operation was requested in the wrong phase. |
| [`unsupported_message`](/docs/reference/http/errors/unsupported_message/) | The message requires an unsupported protocol capability. |
| [`invalid_transport_provider`](/docs/reference/http/errors/invalid_transport_provider/) | An HTTPS handshake was given a connection owned by another Network provider. |

Check whether a [`vix::Result`](/docs/reference/standard/types/result/) contains an error before inspecting its identity. A failed preparation operation can have different ownership consequences from failure after an operation starts; follow the affected operation's reference page.

## Example

```cpp
if (!prepared)
{
    const vix::Error &error = prepared.error();

    if (error.identity() == vix::http::invalid_message)
    {
        // Correct the request fields before preparing another exchange.
    }
}
```

Here `prepared` is a `vix::Result` returned by an HTTP preparation call. The fragment illustrates classification; the operation-specific page establishes whether the connection or session remains usable.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
