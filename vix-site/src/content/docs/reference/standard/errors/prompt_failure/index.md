# vix::input_error::prompt_failure

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `5`

```cpp
inline constexpr auto prompt_failure = ErrorIdentity::define<"vix.input">(5);
```

An explicit prompt could not be written or flushed to standard output. Prompt output is attempted before the input read, so this failure does not imply that a token was consumed. The overloads without a prompt do not request prompt output. This identity classifies output failure during an input call, rather than malformed input.

## Example

```cpp
auto value = vix::input<int>("Count: ");
if (!value && value.error().identity() == vix::input_error::prompt_failure)
{
    // The prompt could not be delivered; input was not attempted.
}
```

The fragment uses the explicit prompt overload. Inspect the output environment before retrying.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L31)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
