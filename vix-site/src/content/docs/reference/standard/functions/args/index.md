# vix::args()

Declared in `<vix/Args.hpp>`.

```cpp
Arguments args(int argc, char** argv) noexcept;
```

Returns a borrowed argument view. It does not copy strings or parse options. Invalid metadata terminates.

## Contract

| Aspect | Behavior |
| --- | --- |
| Parameters | Valid `argc` and `argv` from the program entry point. |
| Return | Borrowed `Arguments` view; `argv[0]` is the program name and is excluded from `size()`. |
| Ownership | No strings or pointer array are copied. The original storage must outlive the view and its returned string views. |
| Failure | Invalid metadata terminates; this function does not return a `Result` or parse options. |
| Thread safety | Concurrent observation requires stable `argv` storage. |

## Example

See the [complete verified example](/docs/standard/arguments/).

## Source code

- [Args.hpp — public declaration and implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Args.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Input error identities](/docs/reference/standard/errors/)
