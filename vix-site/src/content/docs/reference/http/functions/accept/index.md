# vix::http::accept

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<ServerSession>> accept(vix::network::Provider &, vix::network::TcpListener &, ServerOptions = {});
```

Returns a lazy one-connection admission operation. Resulting session handles exactly one request and response.

## Parameters and outcomes

`provider` must own `listener`. `options` supplies admission cancellation/deadline and budgets inherited by the resulting one-request session. Preparation returns a lazy `Operation<ServerSession>` or an error. Starting it accepts one TCP connection; a successful completion transfers that accepted connection into the session. Admission is capped by an absolute 30-second deadline, shortened by an earlier caller deadline. The session then requires one successful `receive_request()` before one `send_response()`. Closing the listener does not finish a session already accepted.

## Ownership and limitations

Client request values are validated and copied before the operation is returned. Session operations retain their state until terminal completion. Providers and accepted connections follow the Network ownership rules. The caller must not destroy a started operation's awaiter before completion. A deadline or cancellation can leave a remote exchange partially transmitted; do not blindly retry side-effecting requests.

## Example

See the [complete HTTP exchange](/docs/domains/http/getting-started/) and [sessions and execution](/docs/domains/http/sessions-and-execution/).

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
