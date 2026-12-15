# C2001 — Compiler syntax error

`compiler.syntax` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The compiler reported a recognized syntax error near the indicated token. Earlier malformed syntax can cause later parser errors, so fix the first independently meaningful compiler finding and then compile again.

## Required evidence

Compiler reports a supported syntax form. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

An incomplete expression or missing statement separator.

## Example

```cpp
int main()
{
    int value = ;
}
```

## What to check

Initialize `value` with a valid expression, such as `0`, before returning it.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: a following syntax error may cascade. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The formatted example above was tested with the installed Linux x86-64 `vix 3.0.0-dev.127227c` CLI. The command exited with status 1 and produced:

```console
$ vix build case.cpp
Compiling case 0.01s
error[C2001]: expected primary-expression before ‘;’ token
  --> case.cpp:3:17
  |
3 |     int value = ;
  |                 ^
  = help: Inspect the reported token and nearby syntax.
```

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L43)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L249)

<a id="related-diagnostics"></a>

## Related documentation

- [C0000](/docs/diagnostics/C0000/)
- [C2002](/docs/diagnostics/C2002/)
