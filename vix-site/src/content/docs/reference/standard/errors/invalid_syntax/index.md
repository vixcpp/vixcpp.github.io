# vix::input_error::invalid_syntax

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `2`

```cpp
inline constexpr auto invalid_syntax = ErrorIdentity::define<"vix.input">(2);
```

The entire token did not match the requested numeric type. Integer input rejects a leading plus sign, a minus sign for an unsigned type, an empty digit sequence, and nondecimal characters. Floating input requires `std::from_chars` to consume the complete token. A syntactically valid number outside the type's range instead reports [`numeric_range`](/docs/reference/standard/errors/numeric_range/). The token has been consumed before the error is returned.

## Example

```cpp
auto value = vix::input<int>();
if (!value && value.error().identity() == vix::input_error::invalid_syntax)
{
    // Request a new token or report the invalid input.
}
```

A blind retry does not reread the invalid token.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L28)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
