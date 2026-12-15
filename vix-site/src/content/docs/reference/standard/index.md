# Standard API reference

This reference lists the public identities in the 14 application-facing Standard component headers. `<vix/standard.hpp>` includes them together. Header-only definitions are linked at audited source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The installed executable used for examples reports `vix 3.0.0-dev.127227c`; no revision match is assumed.

Standard supplies common result, error, completion, cancellation, time, input, output and argument types used by other Domains. A [`Result<T>`](/docs/reference/standard/types/result/) distinguishes a value from an operation error; a [`Completion<T>`](/docs/reference/standard/types/completion/) also represents cancellation. These types do not choose an execution context or schedule work by themselves.

- [Functions](/docs/reference/standard/functions/)
- [Types](/docs/reference/standard/types/)
- [Enumerations](/docs/reference/standard/enums/)
- [Input error identities](/docs/reference/standard/errors/)

## Example

```cpp
auto line = vix::input();
if (!line)
{
    // Inspect the Error before using a value.
}
else
{
    vix::print(line.value());
}
```

This fragment reads a line from standard input and writes it to standard output. The input `Result` owns a successful string value.

## Source code

- [standard.hpp: public umbrella header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)

## Related documentation

- [Standard programming model](/docs/standard/)
- [Files API reference](/docs/reference/files/)
