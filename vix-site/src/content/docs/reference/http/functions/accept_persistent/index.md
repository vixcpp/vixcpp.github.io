# vix::http::accept_persistent

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<PersistentServerSession>> accept_persistent(vix::network::Provider &, vix::network::TcpListener &, ServerOptions = {});
```

Accepts one TCP connection for serial HTTP/1.1 exchanges; surplus received bytes remain staged between requests.

## Parameters and outcomes

`provider` must own `listener`. `options` supplies the admission policy and limits stored with the resulting session. The lazy operation accepts one TCP connection and returns a `PersistentServerSession` on success. Its admission deadline is capped at 30 seconds; each later receive/send operation gets its own 30-second default. The session retains surplus bytes for later sequential requests. It does not permit concurrent exchanges or create a client-side connection pool.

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
