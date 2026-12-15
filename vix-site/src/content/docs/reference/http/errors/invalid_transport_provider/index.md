# vix::http::invalid_transport_provider

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto invalid_transport_provider = vix::ErrorIdentity::define<"vix.http">(14);
```

The accepted TCP connection supplied to `https_handshake()` or `https_handshake_persistent()` belongs to a different Network provider from the one passed to the operation. The implementation checks provider identity before transferring connection ownership. A closed connection is reported with a Network identity instead.

Compare this identity with [`vix::Error::identity()`](/docs/reference/standard/types/error/) after checking that a result contains an error.

## Handling

Use the provider that owns the accepted connection. When preparation returns this error, the caller still owns the connection and must decide whether to close it. The failed preparation has not started a TLS handshake.

## Example

In this fragment, `error` is a `const vix::Error&` obtained from an unsuccessful HTTP operation.

```cpp
if (error.identity() == vix::http::invalid_transport_provider)
{
    // Keep ownership of the connection and use its original provider.
}
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L24): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)
- [`https_handshake()`](/docs/reference/http/functions/https_handshake/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
