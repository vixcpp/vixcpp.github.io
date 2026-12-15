# C0000 — Compiler diagnostic

`compiler.unrecognized` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The external compiler produced a finding that Vix could not classify more narrowly without guessing. The compiler message, severity, source location, and related notes remain the diagnostic evidence. A generic code does not make the underlying compiler finding less specific.

## Required evidence

Compiler finding without a supported narrower predicate. Supported evidence sources: GCC|Clang. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

```text
a.cpp:1:1: error: backend-specific constraint
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify a C++ cause. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L31)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L250)
- [`src/build/BuildStyle.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/build/BuildStyle.cpp#L730)
- [`src/diagnostics/CompilerRulePresentation.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/CompilerRulePresentation.cpp#L11)
- [`src/errors/build/CMakeBuildErrors.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1606)

<a id="related-diagnostics"></a>

## Related documentation

- [C1001](/docs/diagnostics/C1001/)
- [C2001](/docs/diagnostics/C2001/)
- [C2002](/docs/diagnostics/C2002/)
- [C3001](/docs/diagnostics/C3001/)
- [C5001](/docs/diagnostics/C5001/)
- [C1002](/docs/diagnostics/C1002/)
