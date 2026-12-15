# vix::input()

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix`

```cpp
inline Result<std::string> input();

inline Result<std::string> input(std::string_view prompt);

template <class T>
Result<T> input();

template <class T>
Result<T> input(std::string_view prompt);
```

The non-template overload reads a line. The template overload reads one token as a supported string, integer, float, or double type. A prompt writes and flushes stdout first. Returns a result with a `vix.input` error identity on failure. Android and WASI are not supported by this header.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameters | The optional `std::string_view` prompt is borrowed for the call and written to stdout before reading. `T` may be `std::string`, a supported signed/unsigned integer type, `float`, or `double`. |
| Return | `Result<std::string>` for lines or `Result<T>` for tokens. A successful empty line is distinct from end of input. |
| Conversion | Token reads skip ASCII whitespace and require the whole token to match. Integer `+` is rejected; range and syntax are separate error identities. |
| Failure | The six [`vix.input` identities](/docs/reference/standard/errors/) cover EOF, syntax, numeric range, stream read, prompt write, and input-size limit. No partial value is returned on failure. |
| Ownership | Returned strings own their bytes. The prompt view is not retained. |
| Thread safety | Reads use an input mutex. Prompt writes coordinate with `vix::print`; arbitrary external stream operations do not. |
| Platform | This header rejects Android and WASI; floating input requires floating `std::from_chars`. |

## Example

Inside a function returning `vix::Result<int>`, a failed token read can be propagated directly:

```cpp
vix::Result<int> read_count()
{
    auto count = vix::input<int>("Count: ");

    if (!count)
    {
        return count.error();
    }

    return count.take();
}
```

The prompt is written before the read. See [input and output](/docs/standard/input-output/) for the distinction between line input and token conversion.

## Source code

- [Input.hpp: public declaration and implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Input.hpp#L285)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input error identities](/docs/reference/standard/errors/)
