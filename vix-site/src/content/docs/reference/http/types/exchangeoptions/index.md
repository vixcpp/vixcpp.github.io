# vix::http::ExchangeOptions

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Client exchange deadline/cancellation and message budget.

## Public declaration and members

```cpp
struct ExchangeOptions
{
    vix::network::OperationOptions operation{};
    Limits limits{};
};
```

| Member | Contract |
| --- | --- |
| [`vix::network::OperationOptions operation{};`](#operation) | Cancellation and deadline; the effective one-shot exchange deadline is capped at 30 seconds. |
| [`Limits limits{};`](#limits) | Budgets for outgoing request and incoming response. |

### Operation

```cpp
vix::network::OperationOptions operation{};
```

Cancellation and deadline; the effective one-shot exchange deadline is capped at 30 seconds.

### Limits

```cpp
Limits limits{};
```

Budgets for outgoing request and incoming response.

## Use

The options value is copied into an operation or configuration step. An operation deadline and cancellation token affect progress but do not reverse bytes already sent.

## Example

The following budget applies to the outgoing request and incoming response of one prepared exchange.

```cpp
vix::http::ExchangeOptions options;
options.limits.response_body_bytes = 4096;
auto pending = vix::http::exchange(provider, endpoint, request, options);
```

Here `provider`, `endpoint`, and `request` are existing objects. The result is a lazy operation; check it before awaiting.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L87): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
