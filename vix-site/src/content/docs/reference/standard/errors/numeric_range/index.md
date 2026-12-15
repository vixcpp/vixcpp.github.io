# vix::input_error::numeric_range

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `3`

```cpp
inline constexpr auto numeric_range = ErrorIdentity::define<"vix.input">(3);
```

An integer token exceeded the representable range of the requested type, or floating `std::from_chars` reported an out-of-range value. No narrowed or saturated value is returned. The token has been consumed when the failed `Result` is returned. A different supported numeric type may have a different range.

## Example

```cpp
auto value = vix::input<unsigned short>();
if (!value && value.error().identity() == vix::input_error::numeric_range)
{
    // The token cannot be represented as unsigned short.
}
```

Choose a suitable type or ask for a new token according to the application's input policy.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L29)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
