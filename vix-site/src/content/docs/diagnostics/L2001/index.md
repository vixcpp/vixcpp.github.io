# L2001: Duplicate symbol

`linker.duplicate_symbol` is a linker diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The linker found multiple definitions of a symbol in the linked inputs. Inspect object and library membership as well as definitions in headers; generated objects can participate in the same failure.

## Required evidence

Linker reports multiple definitions. Supported evidence sources: linker. Permitted severities: error.

## Common cause

The same externally linked definition appears more than once.

## Example

**a.cpp**

```cpp
int duplicate = 1;

int main()
{
    return duplicate;
}
```

**b.cpp**

```cpp
int duplicate = 2;
```

When both translation units are linked into one executable target, the installed Linux x86-64 CLI classified the multiple-definition error as `L2001`. The exact linker message includes object paths and varies with the build directory and linker. These source fragments must be built as separate translation units; including one file into the other would demonstrate a different mistake.

## What to check

Keep one definition; other translation units can use `extern int duplicate;`. Inline variables can be appropriate for intentional header definitions in C++17 and later.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may involve generated objects. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L52)
- [`src/ErrorHandler.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1616)

<a id="related-diagnostics"></a>

## Related documentation

- [L1001](/docs/diagnostics/L1001/)
- [L0000](/docs/diagnostics/L0000/)
