# vix::http::HeaderField

**Header:** `<vix/http/Http.hpp>` · **Namespace:** `vix::http`

An owned field name and value. The vector containing it can retain duplicate names; protocol validation occurs at operation preparation or parsing.

## Public declaration and members

```cpp
struct HeaderField;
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
