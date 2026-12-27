# vix::print()

**Header:** `<vix/Print.hpp>` · **Namespace:** `vix`

```cpp
template <typename... Values>
bool print(const Values &...values) noexcept;
```

Writes supported values to stdout separated by spaces and followed by a newline. Returns false if this call detects a write failure. It serializes calls through its own mutex and stages output in bounded chunks. Unsupported types fail compilation; output is not automatically flushed at return. Android and WASI are not supported by this header.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameter | `const Values&...`; each value must match a supported scalar, string, or finite container form. |
| Return | `bool`: true if all bytes were accepted into the C stdout stream without a detected error during this call. |
| Formatting | One space separates top-level values; each call ends with a newline, including a zero-argument call. Nested string elements are escaped and quoted. |
| Failure | A write or nesting-depth failure returns false, possibly after a prefix was written. A POSIX broken pipe retains the process's signal behavior. Unsupported types fail compilation. |
| Ownership | Values are borrowed for the duration of the call; C strings must be valid and terminated. |
| Thread safety | Calls to `vix::print` are serialized with one another; unrelated stdout writers are not coordinated. |
| Platform | This header rejects Android and WASI in Vix 3.0.2. |

## Example

```cpp
bool written = vix::print("count:", 3);
if (!written)
{
    // The call detected an output failure; some prefix may have been written.
}
```

This fragment writes to the current process's standard output. `true` does not prove that a downstream consumer received the bytes. See [input and output](/docs/standard/input-output/) for formatting behavior.

## Source code

- [Print.hpp: public declaration and implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Print.hpp#L267)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input and output](/docs/standard/input-output/)

## Development branch (`next`, Vix 3.0.3)

The [development implementation](https://github.com/vixcpp/vix/blob/df6e3412dee0113b9ea91dc335aa8ebd130a566b/standard/include/vix/Print.hpp) adds bounded native arrays, `forward_list`, allocator-aware sequence containers, ordered and unordered sets and maps, pairs, tuples, optionals, variants, enums, `std::byte`, object pointer addresses, `nullptr`, and C++20 UTF-8 text. Existing scalar, narrow-text, buffering, synchronization, and failure behavior remains in effect.

| Form | Representation |
| --- | --- |
| Native array or finite sequence/set | `[1, 2, 3]` in iteration order |
| Map | `{"x": 10}` in iteration order, retaining duplicate keys |
| Pair or tuple | `(10, 20)` or `(42, true, "Vix")` |
| Optional | `optional(42)` or `nullopt` |
| Variant | `variant[0](42)` or `<valueless>` |
| Enum or `std::byte` | Underlying decimal value or unsigned decimal byte value |
| Null pointer | `<null>` |

Object and void pointers print an address without dereferencing. A standalone `char8_t` prints its numeric code unit. Narrow and `char8_t` text writes the supplied bytes without UTF-8 validation or transcoding; bounded inputs retain embedded NUL bytes, and nested text is quoted and escaped. Non-null C-string pointers must be terminated. Wide, UTF-16, and UTF-32 text, function/member pointers, arbitrary objects, and unbounded ranges remain unsupported. This development behavior is not part of the Vix 3.0.2 release.
