# vix::http::exchange

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

```cpp
vix::Result<vix::network::Operation<Response>> exchange(vix::network::Provider &, const vix::network::Endpoint &, const Request &, ExchangeOptions = {});
```

Snapshots and validates a request, then returns a lazy one-shot TCP exchange operation. Transport connect, send, parse and cleanup occur when started; effective deadline is at most 30 seconds.

## Parameters and outcomes

`provider` drives the lazy operation. `endpoint` chooses the TCP destination; Vix does not derive HTTP `Host` from it. `request` must be a supported HTTP/1.1 message. `options` supplies cancellation, a deadline and message budgets. Preparation validates and snapshots the request and can return `invalid_message`, `unsupported_message`, `message_too_large` or an allocation/provider error. Once started, the operation connects, sends, parses one complete final response and retires its transport. Its effective absolute deadline is at most 30 seconds from preparation. A parsed 4xx or 5xx is a successful `Completion<Response>` carrying that status value.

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
