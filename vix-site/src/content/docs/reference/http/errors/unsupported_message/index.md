# vix::http::unsupported_message

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto unsupported_message = vix::ErrorIdentity::define<"vix.http">(13);
```

A message requests a protocol capability outside this API, such as an unsupported HTTP version, CONNECT tunneling, or a connection upgrade. The exact unsupported condition depends on the operation and is described by the returned error message.

Compare this identity with [`vix::Error::identity()`](/docs/reference/standard/types/error/) after checking that a result contains an error.

## Handling

Choose a supported message form or another implementation for the required capability. An unsupported response prepared locally can be revised before submission. A persistent session that has received an unsupported request must follow its documented terminal-failure handling.

## Example

In this fragment, `error` is a `const vix::Error&` obtained from an unsuccessful HTTP operation.

```cpp
if (error.identity() == vix::http::unsupported_message)
{
    // Use a supported protocol operation; do not reinterpret the message.
}
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L23): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
