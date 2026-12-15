# vix::http::message_too_large

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto message_too_large = vix::ErrorIdentity::define<"vix.http">(11);
```

An HTTP message exceeded a configured or fixed budget, including body size, header section size, parser staging capacity, or serialized output size. The error does not identify which budget was crossed by itself; inspect the returned error message and the applicable `Limits`.

Compare this identity with [`vix::Error::identity()`](/docs/reference/standard/types/error/) after checking that a result contains an error.

## Handling

Bound incoming messages and set limits appropriate to the application. A session that fails while parsing an oversized message must be retired. Increasing a limit also increases potential memory and work consumption; it does not establish a total application memory bound.

## Example

In this fragment, `error` is a `const vix::Error&` obtained from an unsuccessful HTTP operation.

```cpp
if (error.identity() == vix::http::message_too_large)
{
    // Inspect the applicable Limits and reject or retire the message.
}
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L21): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [`Limits`](/docs/reference/http/types/limits/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
