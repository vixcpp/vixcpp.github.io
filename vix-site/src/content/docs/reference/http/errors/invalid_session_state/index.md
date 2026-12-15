# vix::http::invalid_session_state

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
inline constexpr auto invalid_session_state = vix::ErrorIdentity::define<"vix.http">(12);
```

The requested operation is not valid for the session phase, or the session is empty. For example, a one-request session cannot send a response before receiving its request, and a persistent session cannot begin another request while its current exchange is unfinished. This is a local operation-state error, not a peer status code.

Compare this identity with [`vix::Error::identity()`](/docs/reference/standard/types/error/) after checking that a result contains an error.

## Handling

Inspect the session sequence and call the operation only in its documented phase. An invalid call does not by itself establish that an earlier request or response was transmitted. Do not use a session after it has been closed or moved from.

## Example

In this fragment, `error` is a `const vix::Error&` obtained from an unsuccessful HTTP operation.

```cpp
if (error.identity() == vix::http::invalid_session_state)
{
    // Correct the operation order or discard the empty session.
}
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L22): supported interface.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
