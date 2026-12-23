# Standard API reference

This reference covers the public interfaces of the 14 Standard component headers in Vix 3.0.2. The convenience `<vix/standard.hpp>` includes them, except Print and Input on Android and WASI. Source links identify the published Vix 3.0.2 tag.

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

- [standard.hpp: public umbrella header](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/include/vix/standard.hpp)

## Related documentation

- [Standard programming model](/docs/standard/)
- [Files API reference](/docs/reference/files/)
