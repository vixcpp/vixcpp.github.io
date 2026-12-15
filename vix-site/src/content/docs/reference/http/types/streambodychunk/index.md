# vix::http::StreamBodyChunk

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Outcome of one streamed request-body read, including end-of-body and any terminal trailers.

## Public declaration and members

```cpp
struct StreamBodyChunk
{
    std::size_t bytes{};
    bool end{};
    std::vector<HeaderField> trailers;
};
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

`StreamBodyChunk` owns its trailer vector. `bytes` counts the bytes placed in the caller-provided read buffer for this operation; `end` marks the end of the request body. Copying duplicates the trailers; moving transfers them. The buffer itself remains caller-owned.

## Example

After a successful `read_request_body()` completion, use the returned count with the same live input buffer:

```cpp
auto received = chunk.bytes;
if (chunk.end)
{
    auto trailers = std::move(chunk.trailers);
}
```

Here `chunk` is the owned `StreamBodyChunk` from that completion. `received` counts decoded bytes placed in the caller buffer; a successful result may contain zero bytes when the body ends.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L65): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): streamed request processing.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
