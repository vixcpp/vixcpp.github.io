# C4002 — Missing dependent typename

`compiler.dependent_typename_missing` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

A compiler explicitly requires `typename` before a dependent qualified name used as a type. The suggestion is tied to that compiler evidence and source context; Vix does not insert `typename` based only on the spelling of a name.

## Required evidence

Compiler explicitly requires typename before a dependent type name. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

The dependent name appears in a type position without the required disambiguator in the selected language mode.

## Example

Incorrect C++20:

```cpp
template<class T>
void process(const T::value_type& value) { (void)value; }
```

Adding `int main() { return 0; }` and running `vix run typename.cpp` with the published Linux x86-64 3.0.0 CLI and GCC returned status 1. The source diagnostic on stderr was:

```text
error[C4002]: need ‘typename’ before ‘T::value_type’ because ‘T’ is a dependent scope
  --> typename.cpp:2:20
  |
2 | void process(const T::value_type& value) { (void)value; }
  |                    ^
  = help: add typename at the reported dependent type name
```

GCC and Clang both rejected this specific C++20 fixture, but their wording and caret widths differ. The classification follows each compiler's explicit dependent-type evidence.

## What to check

Corrected:

```cpp
template<class T>
void process(const typename T::value_type& value) { (void)value; }
```

## Related diagnostics

[C4004](/docs/diagnostics/C4004/) identifies an invalid member type at an instantiated use site.

## Limits of this classification

Language mode affects where `typename` is required. This code follows an explicit compiler diagnostic in the selected mode; Vix.cpp does not infer the correction from source spelling.

The catalog also records: language-mode dependent; no suggestion from spelling alone. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L47). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L213).
