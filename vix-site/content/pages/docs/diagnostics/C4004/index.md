# C4004 — Invalid instantiated dependent member type

`compiler.dependent_member_type_invalid` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

An instantiated dependent nested type is invalid at the reported substitution or instantiation site. Preserve the concrete instantiated type and compiler chain when investigating it; a following undeclared-name error can be an independent finding.

## Required evidence

Compiler reports an invalid nested type at an instantiation or substitution site. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

The instantiated argument lacks the required nested type in this example.

## Example

Incorrect C++20:

```cpp
template<class T> struct Reader { using type = typename T::value_type; };
Reader<int>::type value;
```

## What to check

Corrected example:

```cpp
#include <vector>
template<class T> struct Reader { using type = typename T::value_type; };
Reader<std::vector<int>>::type value;
```

## Related diagnostics

[C4003](/docs/diagnostics/C4003/) identifies a rejected template candidate when the compiler provides substitution evidence.

## Limits of this classification

The actual invalid type and the instantiation location come from the compiler. Vix.cpp does not infer a missing header or suppress later independently reported errors; some later errors may be consequences of the first failure, but that relationship is not asserted without evidence.

The catalog also records: a later undeclared-name error may be independent and remains visible. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L49). [Classification or emission: `src/ErrorHandler.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L219).
