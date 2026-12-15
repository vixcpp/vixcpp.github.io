# vix::http::ServerOptions

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Server admission deadline/cancellation and message budget.

## Public declaration and members

```cpp
struct ServerOptions
{
    vix::network::OperationOptions operation{};
    Limits limits{};
};
```

| Member | Contract |
| --- | --- |
| [`vix::network::OperationOptions operation{};`](#operation) | Cancellation and deadline for admission; one-shot session operations inherit the effective deadline. |
| [`Limits limits{};`](#limits) | Budgets for received request and outgoing response. |

### Operation

```cpp
vix::network::OperationOptions operation{};
```

Cancellation and deadline for admission; one-shot session operations inherit the effective deadline.

### Limits

```cpp
Limits limits{};
```

Budgets for received request and outgoing response.

## Use

The options value is copied into an operation or configuration step. An operation deadline and cancellation token affect progress but do not reverse bytes already sent.

## Example

The options are copied during admission preparation:

```cpp
vix::http::ServerOptions options;
options.limits.request_body_bytes = 4096;
auto pending = vix::http::accept(provider, listener, options);
```

Here `provider` owns `listener`. Await the returned operation before using a session. An accepted session owns its transport.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L93): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
