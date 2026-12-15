# Standard functions

The Standard functions are `print`, `input`, and `args`. Each has a dedicated overload and behavior reference.

- [`vix::print`](/docs/reference/standard/functions/print/) — Writes supported values to stdout separated by spaces and followed by a newline. Returns false if this call detects a write failure. It serializes calls through its own mutex and stages output in bounded chunks. Unsupported types fail compilation; output is not automatically flushed at return. Android and WASI are not supported by this header.
- [`vix::input`](/docs/reference/standard/functions/input/) — The non-template overload reads a line. The template overload reads one token as a supported string, integer, float, or double type. A prompt writes and flushes stdout first. Returns a result with a `vix.input` error identity on failure. Android and WASI are not supported by this header.
- [`vix::args`](/docs/reference/standard/functions/args/) — Returns a borrowed argument view. It does not copy strings or parse options. Invalid metadata terminates.

## Source code

- [standard.hpp — public header collection](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
