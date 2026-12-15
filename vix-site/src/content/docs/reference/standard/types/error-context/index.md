# vix::Error::Context

Declared in `<vix/Error.hpp>`.

## Declaration

```cpp
struct Context { std::string key; std::string value; };
```

Owned key/value diagnostic context.

Both public fields are `std::string`. Context text explains a failure but is not included in error identity. It is copied or moved into `Error::with_context`.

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
| [`fields`](#fields) | `std::string key; std::string value;` — Descriptive key and value; Standard defines no universal key vocabulary. |

## Member contracts

### Fields

`std::string key; std::string value;`

Descriptive key and value; Standard defines no universal key vocabulary.

## Example

For a complete compiled example, see [the results and errors chapter](/docs/standard/results-errors/).

## Source code

- [Error.hpp — public declaration and inline implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Error.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
- [Concept and complete example](/docs/standard/results-errors/)
