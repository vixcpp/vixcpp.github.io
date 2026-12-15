# L1001: Unresolved symbol

`linker.unresolved_symbol` is a linker diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The linker could not resolve a referenced symbol from the objects and libraries supplied for the link. The message identifies the unresolved reference; it does not prove which library or definition was intended to provide it.

## Required evidence

Linker reports undefined reference or symbol. Supported evidence sources: linker. Permitted severities: error.

## Common cause

A required definition or linked object/library is absent, or declarations and definitions differ.

## Example

```cpp
int missing();

int main()
{
    return missing();
}
```

With this file named `unresolved.cpp`, the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64 returned status 1 for `vix build unresolved.cpp` and printed:

```console
Compiling unresolved 0.06s
error[L1001]: unresolved.cpp:(.text+0x9): undefined reference to `missing()'
```

Compilation time and object offsets can vary. The failure occurs during linking, after the declaration has compiled.

## What to check

Provide a matching definition of `missing()` and link the object or library containing it.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove which library is missing. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L34)
- [`src/ErrorHandler.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L542)
- [`src/errors/RawLogDetectors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L441)
- [`src/errors/build/CMakeBuildErrors.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/build/CMakeBuildErrors.cpp#L1348)

<a id="related-diagnostics"></a>

## Related documentation

- [L2001](/docs/diagnostics/L2001/)
- [L0000](/docs/diagnostics/L0000/)
