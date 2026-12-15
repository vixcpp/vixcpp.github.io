# vix::http::Request

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Owned request data. Default method GET, target / and HTTP/1.1; constructing this value does not validate or send it.

## Public declaration and members

```cpp
struct Request;
```

| Member | Contract |
| --- | --- |
| [`std::string method{"GET"};`](#method) | Method token. The HTTP layer transports it; application semantics belong to the recipient. |
| [`std::string target{"/"};`](#target) | Request target. Valid origin, absolute, authority or asterisk form is checked before transmission. |
| [`std::string version{"HTTP/1.1"};`](#version) | Public request serialization requires HTTP/1.1. |
| [`std::vector<HeaderField> headers;`](#headers) | Owned, ordered fields. HTTP/1.1 outgoing requests require exactly one valid Host; explicit framing or Connection fields are rejected. |
| [`std::vector<std::byte> body;`](#body) | Owned complete request body, bounded by Limits and the one-shot 64 KiB ceiling. |
| [`std::vector<HeaderField> trailers;`](#trailers) | Parsed chunked trailers may be returned. Outgoing one-shot trailers are unsupported. |

### Method

```cpp
std::string method{"GET"};
```

Method token. The HTTP layer transports it; application semantics belong to the recipient.

### Target

```cpp
std::string target{"/"};
```

Request target. Valid origin, absolute, authority or asterisk form is checked before transmission.

### Version

```cpp
std::string version{"HTTP/1.1"};
```

Public request serialization requires HTTP/1.1.

### Headers

```cpp
std::vector<HeaderField> headers;
```

Owned, ordered fields. HTTP/1.1 outgoing requests require exactly one valid Host; explicit framing or Connection fields are rejected.

### Body

```cpp
std::vector<std::byte> body;
```

Owned complete request body, bounded by Limits and the one-shot 64 KiB ceiling.

### Trailers

```cpp
std::vector<HeaderField> trailers;
```

Parsed chunked trailers may be returned. Outgoing one-shot trailers are unsupported.

## Ownership and validation

The value owns its strings and vectors. Copying duplicates those values; moving transfers their storage. Fields remain writable until a public operation validates and snapshots them. A successful factory or C++ construction does not alone establish valid HTTP wire syntax. References, spans and iterators into a member vector follow ordinary C++ container invalidation rules.

## Example

See the complete [loopback HTTP exchange](/docs/domains/http/getting-started/) and [message model](/docs/domains/http/messages-and-headers/).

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
