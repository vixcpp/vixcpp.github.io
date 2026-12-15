# vix::input()

Declared in `<vix/Input.hpp>`.

```cpp
Result<std::string> input(); Result<std::string> input(std::string_view prompt); template <class T> Result<T> input(); template <class T> Result<T> input(std::string_view prompt);
```

The non-template overload reads a line. The template overload reads one token as a supported string, integer, float, or double type. A prompt writes and flushes stdout first. Returns a result with a `vix.input` error identity on failure. Android and WASI are not supported by this header.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameters | The optional `std::string_view` prompt is borrowed for the call and written to stdout before reading. `T` may be `std::string`, a supported signed/unsigned integer type, `float`, or `double`. |
| Return | `Result<std::string>` for lines or `Result<T>` for tokens. A successful empty line is distinct from end of input. |
| Conversion | Token reads skip ASCII whitespace and require the whole token to match. Integer `+` is rejected; range and syntax are separate error identities. |
| Failure | The six `vix.input` identities cover EOF, syntax, numeric range, stream read, prompt write, and input-size limit. |
| Ownership | Returned strings own their bytes. The prompt view is not retained. |
| Thread safety | Reads use an input mutex. Prompt writes coordinate with `vix::print`; arbitrary external stream operations do not. |
| Platform | This header rejects Android and WASI; floating input requires floating `std::from_chars`. |

## Example

See the [complete verified example](/docs/standard/input-output/).

## Source code

- [Input.hpp — public declaration and implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input error identities](/docs/reference/standard/errors/)
