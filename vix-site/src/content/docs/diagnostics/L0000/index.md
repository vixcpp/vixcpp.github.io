# L0000: Linker diagnostic

`linker.unrecognized` is a linker diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The external linker produced a finding that Vix could not safely classify more narrowly. Inspect the original linker text and object inputs; this fallback does not establish that a symbol, file, or particular library is missing.

## Required evidence

Linker finding without a supported narrower predicate. Supported evidence sources: linker. Permitted severities: error|warning|note.

## Common cause

Use the original message, retained domain issue code and backend evidence to determine the cause; the code alone cannot identify it.

## Example

The following source compiles, but the command requests a library that is not available in the local linker search paths:

```cpp
int main()
{
    return 0;
}
```

With that file as `main.cpp`, the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64 returned status 1 for `vix build main.cpp -l -lmissing_vix_example` and printed:

```console
Compiling main 0.03s
error[L0000]: linking failed
  = note: Compilation succeeded, but the final executable could not be created.
  = help: check that every required .cpp file and library is included in the build
```

The timing can vary. The generic identity does not encode the unavailable library name; inspect the original linker output when available.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not identify the missing input. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L33)
- [`src/errors/RawLogDetectors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L441)

<a id="related-diagnostics"></a>

## Related documentation

- [L1001](/docs/diagnostics/L1001/)
- [L2001](/docs/diagnostics/L2001/)
