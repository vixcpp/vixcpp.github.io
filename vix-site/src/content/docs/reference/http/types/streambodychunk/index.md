# vix::http::StreamBodyChunk

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Outcome of one streamed request-body read, including end-of-body and any terminal trailers.

## Public declaration and members

```cpp
struct StreamBodyChunk;
```

| Member | Contract |
| --- | --- |
| [`std::size_t bytes{};`](#bytes) | Number of decoded bytes written into the caller span for this operation. |
| [`bool end{};`](#end) | True when the request body and its framing have completed. |
| [`std::vector<HeaderField> trailers;`](#trailers) | Owned terminal trailers when chunked framing ends. |

### Bytes

```cpp
std::size_t bytes{};
```

Number of decoded bytes written into the caller span for this operation.

### End

```cpp
bool end{};
```

True when the request body and its framing have completed.

### Trailers

```cpp
std::vector<HeaderField> trailers;
```

Owned terminal trailers when chunked framing ends.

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
