# vix::input_error::end_of_input

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `1`

```cpp
inline constexpr auto end_of_input = ErrorIdentity::define<"vix.input">(1);
```

`input()` reports this identity when standard input reaches end-of-file before a line or token begins. For a line read, EOF after at least one byte returns that partial line successfully. Typed input skips leading whitespace; EOF before the next non-whitespace byte reports this error. An underlying stream error is [`read_failure`](/docs/reference/standard/errors/read_failure/).

## Example

```cpp
auto line = vix::input();
if (!line && line.error().identity() == vix::input_error::end_of_input)
{
    // No new line began before standard input ended.
}
```

The fragment reads standard input. Do not access `line.value()` in the error branch.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L27)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
