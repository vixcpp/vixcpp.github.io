# Standard functions

The Standard functions are `print`, `input`, and `args`. Each has a dedicated overload and behavior reference.

- [`vix::print`](/docs/reference/standard/functions/print/): Writes supported values to stdout separated by spaces and followed by a newline. Returns false if this call detects a write failure. It serializes calls through its own mutex and stages output in bounded chunks. Unsupported types fail compilation; output is not automatically flushed at return. Android and WASI are not supported by this header.
- [`vix::input`](/docs/reference/standard/functions/input/): The non-template overload reads a line. The template overload reads one token as a supported string, integer, float, or double type. A prompt writes and flushes stdout first. Returns a result with a `vix.input` error identity on failure. Android and WASI are not supported by this header.
- [`vix::args`](/docs/reference/standard/functions/args/): Returns a borrowed argument view. It does not copy strings or parse options. Invalid metadata terminates.

These functions address different resources: `args()` views the entry point's argument storage, `input()` reads standard input, and `print()` writes standard output. The latter two coordinate their own prompt and output operations, but they do not synchronize arbitrary external access to the C standard streams.

## Example

```cpp
auto value = vix::input<int>();
if (value)
{
    bool written = vix::print("value:", value.value());
    if (!written)
    {
        // Handle an output failure.
    }
}
```

This fragment reads a token, then writes a result. Check the failed `Result` separately when input errors matter.

## Source code

- [Args.hpp: argument view factory](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Args.hpp#L136)
- [Input.hpp: line and token input overloads](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Input.hpp#L285)
- [Print.hpp: formatted output function](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/standard/include/vix/Print.hpp#L267)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
