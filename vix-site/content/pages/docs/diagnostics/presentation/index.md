# Diagnostic presentation and evidence

Vix.cpp diagnostics distinguish a category, a proposed numeric identity, an instance message, a source location when available, and retained evidence. A specific code names only a condition for which its classifier has enough evidence. Generic codes such as `C0000`, `P0000`, and `R0000` are truthful fallbacks, not lost opportunities to guess a cause. The 38 current catalog assignments remain provisional pending owner review and are not a frozen public numbering standard.

## Reading a diagnostic

The heading gives the severity and identity, such as `warning[C5001]`. A reported location begins with `-->`. A source excerpt and underline appear only when the renderer has a verified source line and byte-column convention; unknown columns, tabs, Unicode width uncertainty, or changed source content do not justify an invented caret. Paths inside the current project are displayed relative to its root when that shortening is unambiguous; structured evidence retains the original path, and verbose output may show it.

Compiler instantiation and substitution notes remain attached to the relevant primary finding. A genuine compiler note is presented as `= note:`; other related locations retain their role, such as an allocation, conflicting access, or candidate. Distinct errors and warnings are not merged merely because their primary line and message match. In particular, two template instantiations of the same source line can produce separate warnings with different contexts.

The following is an excerpt from the released Linux 3.0.0 CLI using GCC 13.3, `-Wall -Wextra`, and a template instantiated with `int` and `double`. Both warnings refer to line 4, but their instantiation notes identify different calls:

```text
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> template-check.cpp:4:7
  |
4 |     T unused = value;
  |       ^~~~~~
  = note: In instantiation of ‘T calculate(T) [with T = int]’
  = note: required from here
  --> template-check.cpp:10:14
  = help: Use or remove the reported definition if appropriate.
warning[C5001]: unused variable ‘unused’ [-Wunused-variable]
  --> template-check.cpp:4:7
  |
4 |     T unused = value;
  |       ^
  = note: In instantiation of ‘T calculate(T) [with T = double]’
  = note: required from here
  --> template-check.cpp:11:14
  = help: Use or remove the reported definition if appropriate.
```

Clang 17 also produced two separate `C5001` warnings in this fixture, with its own function-template-specialization note wording. The displayed underline is compiler evidence; Vix.cpp does not invent a second span when the retained report supplies only a single caret.

`= help:` offers supported guidance, not a guaranteed automatic edit. If the evidence cannot establish a missing header, null access, deadlock, or Registry absence, the renderer keeps the original compiler or runtime information and avoids that narrower claim. A process signal is not by itself a memory-safety diagnosis. Authenticated sanitizer attribution requires evidence from the owned invocation; arbitrary application stderr that resembles a sanitizer report is not trusted as such.

## Color and streams

On a capable terminal, error headings and primary underlines are red, warning headings and underlines are yellow, source arrows, line numbers, gutters, and notes are blue, and help labels are cyan. Message text and source code keep the terminal's ordinary foreground. `NO_COLOR` and redirected output produce plain text without cursor controls or escape sequences. Vix.cpp's activity renderer is finalized before a diagnostic or the user program writes to its streams.

Untrusted control bytes in diagnostic fields are escaped. Application stdout and stderr retain their own stream identity and are not silently rewritten into a semantic diagnostic. An application returning nonzero is not automatically a Vix.cpp Toolchain failure.

## Verbose evidence and limits

`--verbose` exposes available origin, underlying issue identity, claim basis, retained evidence references, and fuller compiler context. It does not convert an inferred cause into a verified one. Captured output and renderer data have explicit limits; when evidence is incomplete the diagnostic should say so. The accepted combined ASan/UBSan transport limitation can leave genuine raw UBSan output without a specialized Vix.cpp identity. Compiler wording also differs between GCC, Clang, and unsupported forms; a generic fallback preserves the real finding when classification cannot be justified.
