# vix::Error::Context

**Header:** `<vix/Error.hpp>` · **Namespace:** `vix` · **Owning type:** [`Error`](/docs/reference/standard/types/error/)

## Declaration

```cpp
struct Context
{
    std::string key;
    std::string value;
};
```

Owned key/value diagnostic context.

Both public fields are `std::string`. Context text explains a failure but is not included in error identity. It is copied or moved into `Error::with_context`.

The record owns its strings. A copy has independent string storage; a moved-from record remains destructible, but its text should not be relied on. No universal context key vocabulary is defined by Standard.

## Contract

| Aspect | Behavior |
| --- | --- |
| Fields | `key` and `value` are owned `std::string` fields. |
| Meaning | Context is descriptive data; neither field changes the containing error identity. |
| Lifetime | A span returned by `Error::contexts()` borrows records owned by the error. |
| Thread safety | Concurrent reads of unchanged strings are safe; mutating the same record requires synchronization. |

## Public interface

| Member | Declaration and behavior |
| --- | --- |
| [`fields`](#fields) | Owned `key` and `value` strings; Standard defines no universal key vocabulary. |

## Member contracts

### Fields

```cpp
std::string key;

std::string value;
```

Descriptive key and value; Standard defines no universal key vocabulary.

## Example

```cpp
vix::Error::Context context{"path", "config.toml"};
```

The key describes the associated value; it does not change an error's identity. See [results and errors](/docs/standard/results-errors/) for an error that stores context.

## Source code

- [Error.hpp: nested public Context definition and Error implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp#L119)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
