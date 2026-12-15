# C3001 — No matching overload

`compiler.no_matching_overload` is a compiler diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

No available overload matches the call as written. Candidate notes can show why each overload was rejected. When substitution failure is explicitly established, a more specific template diagnostic may apply; a no-match message alone is not proof of that cause.

## Required evidence

Compiler reports no matching call. Supported evidence sources: GCC|Clang. Permitted severities: error.

## Common cause

No viable overload for the supplied argument types or count.

## Example

```cpp
int take(int);
int take(const char *);

int main()
{
    return take();
}
```

## What to check

Pass an argument accepted by one of the declared overloads, for example `take(1)`.

## Limits of this classification

Compiler/linker text recognition is backend- and wording-dependent. The supported captured forms are principally GCC/Clang and recognized GNU/Clang linker forms; a successful MSVC runtime test is not proof of a complete MSVC diagnostic grammar. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: may arise from templates or constraints. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

The formatted example above was tested with the installed Linux x86-64 `vix 3.0.0-dev.127227c` CLI. The command exited with status 1 and produced:

```console
$ vix build case.cpp
Compiling case 0.01s
error[C3001]: no matching function for call to ‘take()’
  --> case.cpp:6:16
   |
6 |     return take();
  |                ^~
  = note: candidate: ‘int take(int)’
  --> case.cpp:1:5
  = note: candidate expects 1 argument, 0 provided
  --> case.cpp:1:5
  = note: candidate: ‘int take(const char*)’
  --> case.cpp:2:5
  = note: candidate expects 1 argument, 0 provided
  --> case.cpp:2:5
  = help: Compare the call arguments with the reported candidates.
```

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L45)
- [`src/ErrorHandler.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/ErrorHandler.cpp#L228)

<a id="related-diagnostics"></a>

## Related documentation

- [C2002](/docs/diagnostics/C2002/)
- [C0000](/docs/diagnostics/C0000/)
