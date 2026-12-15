# vix::http::invalid_message

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto invalid_message = vix::ErrorIdentity::define<"vix.http">(10);
```

The HTTP layer rejected invalid or ambiguous message fields, framing, or incomplete input. This identity can arise while preparing a request or response, parsing a peer message, or detecting surplus bytes in a one-request session. It describes a protocol failure, not an HTTP status code. A Network or TLS failure can instead retain its own identity.

Compare this identity with [`vix::Error::identity()`](/docs/reference/standard/types/error/) after checking that a result contains an error.

## Handling

A prepared message rejected before submission can be corrected and prepared again. A session that fails while receiving or transmitting a message must be retired; bytes may already have crossed the connection, so retry decisions require application-level reasoning.

## Example

In this fragment, `error` is a `const vix::Error&` obtained from an unsuccessful HTTP operation.

```cpp
if (error.identity() == vix::http::invalid_message)
{
    // Reject the message or retire the affected session.
}
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L20): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
