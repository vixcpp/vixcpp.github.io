# C4001 — Template argument kind mismatch

`compiler.template_argument_kind` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A supplied template argument has the wrong kind for its declared parameter: a type, value, or template was expected in a different position. This code is not assigned merely because the number of arguments is wrong or a constant expression cannot be evaluated.

## Required evidence

Compiler says a template argument has the wrong type/value/template kind. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A type was supplied for a non-type parameter in the example below. Other explicitly reported kind mismatches also qualify.

## Example

Incorrect C++20:

```cpp
template <class T, int N> struct Buffer
{
    T data[N];
};
Buffer<int, double> buffer;
```

## What to check

Corrected:

```cpp
template <class T, int N> struct Buffer
{
    T data[N];
};
Buffer<int, 8> buffer;
```

## Limits of this classification

Compare the argument with the declared parameter kind. This code does not cover a wrong argument count, a value that is not a constant expression, or a compiler form that does not establish the mismatch. Those retain the appropriate existing or generic identity.

The catalog also records: does not cover argument count or constant-expression failures. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L46)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L208)

<a id="related-diagnostics"></a>

## Related documentation

- [C0000](/docs/diagnostics/C0000/)
