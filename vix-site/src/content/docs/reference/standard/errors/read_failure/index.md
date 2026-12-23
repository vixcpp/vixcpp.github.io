# vix::input_error::read_failure

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `4`

```cpp
inline constexpr auto read_failure = ErrorIdentity::define<"vix.input">(4);
```

The underlying standard input stream reported an error, or returning a delimiter to the stream failed. This differs from ordinary end-of-file, reported as [`end_of_input`](/docs/reference/standard/errors/end_of_input/) when no line or token began. The identity does not provide a portable operating-system cause. A retry is not guaranteed to make progress.

## Example

```cpp
auto value = vix::input<int>();
if (!value && value.error().identity() == vix::input_error::read_failure)
{
    // Treat the input source as failed; do not use value.value().
}
```

The caller decides whether to stop or replace its input source.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/Input.hpp#L30)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
