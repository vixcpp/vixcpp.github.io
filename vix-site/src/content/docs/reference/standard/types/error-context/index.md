# vix::Error::Context

**Header:** `<vix/Error.hpp>` · **Namespace:** `vix` · **Owning type:** [`vix::Error`](/docs/reference/standard/types/error/)

A public record of one diagnostic key/value pair. It describes a circumstance; neither field changes the containing error's identity.

## Declaration

```cpp
struct Context
{
    std::string key;
    std::string value;
};
```

`Context` is an aggregate with two owning `std::string` members. It has ordinary implicit copy and move operations. A moved-from record remains destructible, but its text content should not be assumed unchanged.

## Contract

| Property | Behavior |
| --- | --- |
| Ownership | A standalone `Context` owns both strings. Passing one to `Error::with_context(Context)` copies or moves it into an `Error`. |
| Interpretation | No universal key vocabulary, uniqueness constraint, numeric typing or lookup API exists. An empty key/value is not rejected here. |
| Borrowing | [`Error::contexts()`](/docs/reference/standard/types/error/#contexts) returns a borrowed span of the error's stored records. |
| Thread safety | Concurrent reads of unchanged records are safe; synchronize mutation of shared records. |

## Public interface

| Member | Declaration | Meaning |
| --- | --- | --- |
| [`key`](#key) | `std::string key;` | Descriptive name of the detail. |
| [`value`](#value) | `std::string value;` | Descriptive string value. |

## Member contracts

### Fields

The following declarations appear inside `struct Context`:

```cpp
std::string key;
std::string value;
```

### Key

The key is an owned string. Vix does not prescribe a global key schema or reject duplicate keys when contexts are appended.

### Value

The value is an owned string. Numbers, paths and other details need explicit conversion by the caller. Error does not redact sensitive content or validate encoding.

## Example

```cpp
vix::Error::Context context{{"field"}, {"threads"}};
```

This excerpt assumes `<vix/Error.hpp>`. The [complete context program](/docs/standard/errors/context-and-causes/) shows addition and iteration.

## Source code

- [Nested public struct](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Error.hpp#L119)

## See also

- [Error::with_context()](/docs/reference/standard/types/error/#with-context)
- [Ownership and lifetime](/docs/standard/errors/ownership-and-lifetime/)
