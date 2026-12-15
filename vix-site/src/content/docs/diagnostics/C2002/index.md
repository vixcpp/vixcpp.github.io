# C2002 — Type mismatch

`compiler.type_mismatch` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler reported incompatible source and destination types or an invalid conversion. The reported type names and related notes establish the mismatch; Vix does not infer whether the programmer intended to change the value, the declaration, or the selected overload.

## Required evidence

Compiler reports invalid conversion or incompatible types. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

A value does not meet the destination type requirements.

## Example

```cpp
int main()
{
    int value = "text";
    return value;
}
```

## What to check

Choose a type that can hold the intended value, such as `const char *` for the string literal in this example. A cast is not a universal fix.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not infer programmer intent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The formatted example above was tested with the installed Linux x86-64 `vix 3.0.0-dev.127227c` CLI. The command exited with status 1 and produced:

```console
$ vix build case.cpp
Compiling case 0.01s
error[C2002]: invalid conversion from ‘const char*’ to ‘int’ [-fpermissive]
  --> case.cpp:3:17
  |
3 |     int value = "text";
  |                 ^~~~~~
  = help: Review the source and destination types reported by the compiler.
```

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L44)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L232)

<a id="related-diagnostics"></a>

## Related documentation

- [C3001](/docs/diagnostics/C3001/)
- [C0000](/docs/diagnostics/C0000/)
