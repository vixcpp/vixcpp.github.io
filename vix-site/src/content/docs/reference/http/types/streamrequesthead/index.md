# vix::http::StreamRequestHead

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Owned parsed request head returned before a streamed body is consumed.

## Public declaration and members

```cpp
struct StreamRequestHead
{
    std::string method;
    std::string target;
    std::string version;
    std::vector<HeaderField> headers;
    std::optional<std::uint64_t> content_length;
    bool chunked{};
};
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

`StreamRequestHead` owns its strings and header vector. It is returned after the request head has been parsed, before the body has necessarily been read. Copying duplicates its values; moving transfers them. References and iterators into `headers` obey ordinary C++ invalidation rules.

## Example

A parsed head identifies the framing selected for the body:

```cpp
if (head.chunked)
{
    // Continue reading the body until StreamBodyChunk::end is true.
}
else if (head.content_length)
{
    auto declared_bytes = *head.content_length;
}
```

Here `head` is the owned `StreamRequestHead` from `receive_request_head()`. A declared length does not mean the body has already arrived.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L55): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): streamed request processing.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
