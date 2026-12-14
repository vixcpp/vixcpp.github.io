# C4002 — Missing dependent typename

`compiler.dependent_typename_missing` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Missing dependent typename. The instance message and retained evidence provide the specific details.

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
