# vix::http::Response

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Owned response data. Default HTTP/1.1, status 200 and reason OK; status is protocol metadata, not an operation outcome.

## Public declaration and members

```cpp
struct Response
{
    std::string version{"HTTP/1.1"};
    unsigned status_code{200};
    std::string reason{"OK"};
    std::vector<HeaderField> headers;
    std::vector<std::byte> body;
    std::vector<HeaderField> trailers;
};
```

| Member | Contract |
| --- | --- |
| [`std::string version{"HTTP/1.1"};`](#version) | Public response serialization requires HTTP/1.1. |
| [`unsigned status_code{200};`](#status-code) | HTTP status, validated as a three-digit 100..599 value during serialization; it does not indicate Vix operation success. |
| [`std::string reason{"OK"};`](#reason) | Owned reason phrase; validated before serialization. |
| [`std::vector<HeaderField> headers;`](#headers) | Owned, ordered fields. Outgoing framing and Connection are generated, so callers cannot supply those fields. |
| [`std::vector<std::byte> body;`](#body) | Owned body. Some statuses prohibit bodies; HEAD suppresses transmission of the selected representation. |
| [`std::vector<HeaderField> trailers;`](#trailers) | Parsed response trailers may be returned; public response serialization does not accept outgoing trailers. |

### Version

```cpp
std::string version{"HTTP/1.1"};
```

Public response serialization requires HTTP/1.1.

### Status_Code

```cpp
unsigned status_code{200};
```

HTTP status, validated as a three-digit 100..599 value during serialization; it does not indicate Vix operation success.

### Reason

```cpp
std::string reason{"OK"};
```

Owned reason phrase; validated before serialization.

### Headers

```cpp
std::vector<HeaderField> headers;
```

Owned, ordered fields. Outgoing framing and Connection are generated, so callers cannot supply those fields.

### Body

```cpp
std::vector<std::byte> body;
```

Owned body. Some statuses prohibit bodies; HEAD suppresses transmission of the selected representation.

### Trailers

```cpp
std::vector<HeaderField> trailers;
```

Parsed response trailers may be returned; public response serialization does not accept outgoing trailers.

## Ownership and validation

`Response` owns its strings, headers, body bytes, and trailers. Copying duplicates these values; moving transfers them. Construction and mutation do not validate wire syntax. An outgoing operation validates and snapshots the response before returning; the original may then be edited or destroyed. References and iterators into its vectors obey ordinary C++ invalidation rules.

## Example

For a successful response with no content:

```cpp
vix::http::Response response;
response.status_code = 204;
response.reason = "No Content";
```

The body remains empty. A 204 response cannot carry a message body; see [message framing](/docs/domains/http/framing-and-limits/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L45): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
