# vix::http::accept

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
[[nodiscard]] vix::Result<vix::network::Operation<ServerSession>> accept(
    vix::network::Provider &, vix::network::TcpListener &, ServerOptions = {});
```

## Parameters and outcome

`provider` must own `listener`. `options.operation` configures cancellation and deadline; `options.limits` is copied into the resulting session. Preparation creates an operation but accepts no connection. Awaiting the operation starts one TCP accept. Successful completion transfers the accepted transport into a [`ServerSession`](/docs/reference/http/types/serversession/) for one request and one response. The effective admission deadline is the earlier of the caller deadline and 30 seconds from preparation. Closing the listener later does not close an already accepted session.

## Ownership and lifetime

The caller must keep `listener` and the provider available while admission is pending. An accepted session owns its transport; its receive and send operations have separate completion and cleanup rules. Cancellation or deadline expiry of admission does not create a session. Do not destroy an awaiter while its started operation is incomplete.

## Example

Here `provider` owns `listener`. `admission` is still a lazy operation; it must be awaited to accept a connection.

```cpp
vix::http::ServerOptions options;
options.limits.request_body_bytes = 4096;
auto admission = vix::http::accept(provider, listener, options);
```

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L202): public declaration.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): operation preparation and completion.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
