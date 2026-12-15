# C1002 — Undeclared name

`compiler.undeclared_name` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler found a name that is not declared in the visible scope at the reported use. Check its spelling, declaration order, namespace qualification, and the declarations made available by included headers before assuming a package is missing.

## Required evidence

Compiler reports an identifier not declared in scope. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A declaration is absent, misspelled or outside scope.

## Example

```cpp
int main()
{
    return missing;
}
```

With the published Linux x86-64 3.0.0 CLI and GCC, `vix run error.cpp` returned status 1. The compiler diagnostic on stderr was:

```text
error[C1002]: ‘missing’ was not declared in this scope
  --> error.cpp:1:21
  |
1 | int main() { return missing; }
  |                     ^~~~~~~
  = help: Check the identifier's spelling, declaration, and scope.
```

## What to check

Declare the intended value in scope or correct a misspelling. This evidence does not identify a particular missing header.

With `CXX=clang++` on the same fixture, the released CLI also returned status 1. Clang reported `use of undeclared identifier 'missing'; did you mean 'using'?` as `C1002` and a separate `expected expression` as `C0000`. The latter is retained rather than merged with the first finding. A compiler's suggested spelling is evidence from that compiler, not a Vix assertion that the suggestion matches the developer's intent.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove which header is required. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L51)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L236)

<a id="related-diagnostics"></a>

## Related documentation

- [C1001](/docs/diagnostics/C1001/)
- [C0000](/docs/diagnostics/C0000/)
