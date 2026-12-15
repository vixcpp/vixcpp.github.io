# C4003 — Template candidate rejected by substitution

`compiler.template_substitution_rejected` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The primary call has no matching overload and a related compiler note explicitly reports template substitution failure for a candidate. Other candidates may have failed for other reasons, and this code does not establish a constraint failure unless the compiler reports one separately.

## Required evidence

No-matching-call primary error with a related compiler note explicitly reporting substitution failure. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

The supplied type does not meet the candidate's substitution requirements in this example.

## Example

Incorrect C++20:

```cpp
template <class T> auto read(const T &) -> typename T::value_type;

int main()
{
    read(42);
}
```

## What to check

Corrected example:

```cpp
#include <vector>

template <class T>
auto read(const T &values) -> typename T::value_type
{
    return values.front();
}

int main()
{
    return read(std::vector<int>{1}) == 1 ? 0 : 1;
}
```

## Limits of this classification

An ordinary overload failure remains C3001. A constraint failure or a generic `candidate template ignored` note does not independently establish substitution failure. GCC may also report a separate invalid dependent type at the substitution site; Vix.cpp retains that finding.

The catalog also records: other candidates may also be nonviable; does not imply a constraint failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L48)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L225)

<a id="related-diagnostics"></a>

## Related documentation

- [C3001](/docs/diagnostics/C3001/)
- [C4004](/docs/diagnostics/C4004/)
