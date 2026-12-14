# C4001 — Template argument kind mismatch

`compiler.template_argument_kind` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Template argument kind mismatch. The instance message and retained evidence provide the specific details.

## Required evidence

Compiler says a template argument has the wrong type/value/template kind. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A type was supplied for a non-type parameter in the example below. Other explicitly reported kind mismatches also qualify.

## Example

Incorrect C++20:

```cpp
template<class T, int N> struct Buffer { T data[N]; };
Buffer<int, double> buffer;
```

## What to check

Corrected:

```cpp
template<class T, int N> struct Buffer { T data[N]; };
Buffer<int, 8> buffer;
```

## Related diagnostics

[C0000](/docs/diagnostics/C0000/) covers unrecognized template forms.

## Limits of this classification

Compare the argument with the declared parameter kind. This code does not cover a wrong argument count, a value that is not a constant expression, or a compiler form that does not establish the mismatch. Those retain the appropriate existing or generic identity.

The catalog also records: does not cover argument count or constant-expression failures. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.
