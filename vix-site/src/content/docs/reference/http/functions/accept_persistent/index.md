# vix::http::accept_persistent

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<PersistentServerSession>>
accept_persistent(vix::network::Provider &, vix::network::TcpListener &,
                  ServerOptions = {});
```

## Parameters and outcome

`provider` must own `listener`. Preparation creates a lazy admission operation and copies `options.limits`. Awaiting it accepts one TCP connection and produces a [`PersistentServerSession`](/docs/reference/http/types/persistentserversession/) on success. The admission deadline is capped at 30 seconds from preparation. Each later session operation has its own finite default. The session retains surplus received bytes for sequential HTTP/1.1 exchanges.

## Ownership and lifetime

Keep `listener` and the provider available while admission is pending. The completed session owns the accepted transport. Exchanges on that session are serial; it is not a client connection pool and does not permit simultaneous requests. Cancellation or admission failure yields no session. Do not destroy a started operation awaiter before completion.

## Example

Here `provider` owns `listener`. The header limit applies to messages later received by the successful session.

```cpp
vix::http::ServerOptions options;
options.limits.header_fields = 32;
auto admission = vix::http::accept_persistent(provider, listener, options);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L208): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
