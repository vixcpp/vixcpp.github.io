# vix::input_error::resource_limit

**Header:** `<vix/Input.hpp>` · **Namespace:** `vix::input_error` · **Domain:** `vix.input` · **Code:** `6`

```cpp
inline constexpr auto resource_limit = ErrorIdentity::define<"vix.input">(6);
```

A line or string token exceeded 1 MiB of input bytes, or a floating token exceeded 256 bytes. These are per-input limits in the current implementation. The reader consumes the oversized line or token through its terminator before returning the error; no truncated value is returned. Integer parsing uses range and syntax checks rather than this token-size limit. The limits do not bound total process memory or all input over several calls.

## Example

```cpp
auto value = vix::input<std::string>();
if (!value && value.error().identity() == vix::input_error::resource_limit)
{
    // The token exceeded the supported size; no partial string is returned.
}
```

Applications accepting larger data need a different input strategy.

## Source code

- [Input.hpp: public identity and input implementation](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Input.hpp#L32)

## Related documentation

- [Input error identities](/docs/reference/standard/errors/)
- [`input()` API](/docs/reference/standard/functions/input/)
- [Input and output](/docs/standard/input-output/)
