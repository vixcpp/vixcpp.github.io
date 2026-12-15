# vix::http::invalid_transport_provider

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto invalid_transport_provider = vix::ErrorIdentity::define<"vix.http">(14);
```

An HTTPS transport belongs to another Network provider or cannot be associated. Compare a returned `vix::Error::identity()` with this value when the HTTP layer reports a failure. This runtime value is distinct from a Vix Toolchain diagnostic or an HTTP status code. A lower Network or TLS failure can propagate with its original identity; handle the actual error rather than assuming every failed exchange has a `vix.http` identity.

## Handling

Preserve the error message and context while retiring any failed or cancelled session. For an incomplete exchange, the caller cannot infer that the peer received no bytes. See [errors and troubleshooting](/docs/domains/http/errors-and-troubleshooting/).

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
