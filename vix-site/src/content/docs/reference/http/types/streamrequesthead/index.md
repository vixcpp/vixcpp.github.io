# vix::http::StreamRequestHead

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Owned parsed request head returned before a streamed body is consumed.

## Public declaration and members

```cpp
struct StreamRequestHead;
```

| Member | Contract |
| --- | --- |
| [`std::string method;`](#method) | Parsed request method. |
| [`std::string target;`](#target) | Parsed request target. |
| [`std::string version;`](#version) | Parsed HTTP version; persistent sessions accept HTTP/1.1. |
| [`std::vector<HeaderField> headers;`](#headers) | Owned parsed header fields. |
| [`std::optional<std::uint64_t> content_length;`](#content-length) | Declared fixed length if present; absent for chunked and other supported forms. |
| [`bool chunked{};`](#chunked) | True when Transfer-Encoding selected chunked request framing. |

### Method

```cpp
std::string method;
```

Parsed request method.

### Target

```cpp
std::string target;
```

Parsed request target.

### Version

```cpp
std::string version;
```

Parsed HTTP version; persistent sessions accept HTTP/1.1.

### Headers

```cpp
std::vector<HeaderField> headers;
```

Owned parsed header fields.

### Content_Length

```cpp
std::optional<std::uint64_t> content_length;
```

Declared fixed length if present; absent for chunked and other supported forms.

### Chunked

```cpp
bool chunked{};
```

True when Transfer-Encoding selected chunked request framing.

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
