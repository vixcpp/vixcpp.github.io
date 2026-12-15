# vix::http::Limits

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

Per-operation or per-session message budgets. Defaults are shown in the member table; application allocation and simultaneous sessions remain outside these limits.

## Public declaration and members

```cpp
struct Limits
{
    std::size_t request_body_bytes{65536};
    std::size_t response_body_bytes{65536};
    std::size_t start_line_bytes{8192};
    std::size_t header_bytes{32768};
    std::size_t header_fields{100};
    std::size_t trailer_bytes{8192};
    std::size_t trailer_fields{32};
    std::size_t total_decoded_message_bytes{131072};
    std::size_t serialized_message_bytes{131072};
};
```

| Member | Contract |
| --- | --- |
| [`std::size_t request_body_bytes{65536};`](#request-body-bytes) | Request body budget; buffered one-shot reception is also capped at 65536 bytes. |
| [`std::size_t response_body_bytes{65536};`](#response-body-bytes) | Response body budget; buffered one-shot reception is also capped at 65536 bytes. |
| [`std::size_t start_line_bytes{8192};`](#start-line-bytes) | Maximum start-line bytes; public parser configuration cannot raise its internal default. |
| [`std::size_t header_bytes{32768};`](#header-bytes) | Header section byte budget. |
| [`std::size_t header_fields{100};`](#header-fields) | Maximum header field count. |
| [`std::size_t trailer_bytes{8192};`](#trailer-bytes) | Trailer section byte budget. |
| [`std::size_t trailer_fields{32};`](#trailer-fields) | Maximum trailer field count. |
| [`std::size_t total_decoded_message_bytes{131072};`](#total-decoded-message-bytes) | Budget for decoded message data including syntax and body; can constrain streaming. |
| [`std::size_t serialized_message_bytes{131072};`](#serialized-message-bytes) | Serialized output budget; buffered one-shot output also has a 131072-byte ceiling. |

### Request_Body_Bytes

```cpp
std::size_t request_body_bytes{65536};
```

Request body budget; buffered one-shot reception is also capped at 65536 bytes.

### Response_Body_Bytes

```cpp
std::size_t response_body_bytes{65536};
```

Response body budget; buffered one-shot reception is also capped at 65536 bytes.

### Start_Line_Bytes

```cpp
std::size_t start_line_bytes{8192};
```

Maximum start-line bytes; public parser configuration cannot raise its internal default.

### Header_Bytes

```cpp
std::size_t header_bytes{32768};
```

Header section byte budget.

### Header_Fields

```cpp
std::size_t header_fields{100};
```

Maximum header field count.

### Trailer_Bytes

```cpp
std::size_t trailer_bytes{8192};
```

Trailer section byte budget.

### Trailer_Fields

```cpp
std::size_t trailer_fields{32};
```

Maximum trailer field count.

### Total_Decoded_Message_Bytes

```cpp
std::size_t total_decoded_message_bytes{131072};
```

Budget for decoded message data including syntax and body; can constrain streaming.

### Serialized_Message_Bytes

```cpp
std::size_t serialized_message_bytes{131072};
```

Serialized output budget; buffered one-shot output also has a 131072-byte ceiling.

## Enforcement

Defaults bound one message or operation, not all sessions in a process. The one-shot buffered path also has fixed 64 KiB body and 128 KiB serialized ceilings. A lower configured value tightens that path. A larger value cannot raise those one-shot ceilings. Persistent streamed responses use the configured body total and 16 KiB per-write chunks; staged syntax has separate internal caps.

## Example

Set a smaller budget before preparing an exchange or accepting a session:

```cpp
vix::http::Limits limits;
limits.request_body_bytes = 4096;
limits.header_fields = 32;
```

These values constrain individual messages. They do not cap the number of concurrent sessions or all allocations in the process.

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L72): public definition.
- [HttpApi.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): one-shot message limits.
- [PersistentSession.cpp](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): persistent and streamed message limits.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
