# vix::http::HeaderField

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

An owned field name and value. The vector containing it can retain duplicate names; protocol validation occurs at operation preparation or parsing.

## Public declaration and members

```cpp
struct HeaderField
{
    std::string name;
    std::string value;
};
```

| Member | Contract |
| --- | --- |
| [`std::string name;`](#name) | Owned field name; HTTP token syntax is checked when a message is prepared or parsed. |
| [`std::string value;`](#value) | Owned field value; line breaks and prohibited controls fail validation. |

### Name

```cpp
std::string name;
```

Owned field name; HTTP token syntax is checked when a message is prepared or parsed.

### Value

```cpp
std::string value;
```

Owned field value; line breaks and prohibited controls fail validation.

## Ownership and validation

`HeaderField` owns two strings. Copying copies both; moving transfers their storage. Constructing a field does not validate HTTP field syntax. Validation occurs when a containing message is prepared for an operation or when input is parsed.

## Example

`HeaderField` can be stored in a request's header vector:

```cpp
vix::http::Request request;
request.headers.push_back({"Host", "peer.example"});
```

The vector can contain duplicate names. The meaning of repeated fields depends on the field; see [headers and messages](/docs/domains/http/messages-and-headers/).

## Source code

- [Public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp#L26): public definition.
- [Implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation and operation behavior.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [HTTP protocol model](/docs/domains/http/protocol-model/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/)
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/)
