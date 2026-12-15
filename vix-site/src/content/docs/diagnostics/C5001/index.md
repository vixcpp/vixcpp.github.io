# C5001: Unused definition warning

`compiler.unused_warning` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler reported a definition that is not used under the selected warning policy. Vix keeps independent template instantiations separate even if the warnings share a source line. Warning flags and compiler choice can change whether this finding is emitted.

## Required evidence

Compiler reports a definition not used. Supported evidence sources: GCC|Clang. Permitted severities: warning.

## Common cause

An unused definition reported by the compiler.

## Example

```cpp
int main()
{
    int unused = 1;
    return 0;
}
```

With the installed `vix 3.0.0-dev.127227c` CLI and GCC on Linux x86-64, `vix build warning.cpp -c -Wall -Wextra` returned status 0 and printed:

```console
Compiling warning 0.06s
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> warning.cpp:3:9
  |
3 |     int unused = 1;
  |         ^~~~~~
  = help: Use or remove the reported definition if appropriate.
Finished debug build in 0.11s
Output ./warning
```

The compiler reported the variable as unused. The line is not a Vix-inferred data-flow proof; different compiler options can suppress or promote the warning. The timing is one observed run and may vary.

## What to check

Remove the unused definition if unnecessary, or call it when that is the intended behavior. Do not disable warnings merely to hide it.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: warning policy is compiler-dependent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L50)
- [`src/ErrorHandler.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L243)

<a id="related-diagnostics"></a>

## Related documentation

- [C0000](/docs/diagnostics/C0000/)
