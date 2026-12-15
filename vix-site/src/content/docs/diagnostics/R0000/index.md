# R0000 — Runtime diagnostic

`runtime.unrecognized` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Vix reported a failure in its runtime diagnostic category without a narrower supported identity. This category also covers command setup failures: `vix build` uses it when project discovery finds no project or finds both `vix.toml` and `CMakeLists.txt` at one root. In those cases no child program has run. When the failure does come from an owned child process, its status, stderr, and any corroborated sanitizer evidence remain relevant; the code alone does not identify a memory or concurrency defect.

## Required evidence

An observed failure presented with runtime category and no supported narrower predicate. The catalog lists process and corroborated sanitizer reports as evidence sources; the audited command implementation also calls the runtime-category error presenter directly for setup and discovery errors. Permitted severities are error, warning, and note.

## Common cause

Read the message. It can identify missing or ambiguous project authority, a command setup problem, or an unclassified owned-process failure. The identity itself does not distinguish these causes.

The native `vix run` path can also report this outer code when a locked Registry package is rejected during preparation, including after authenticated revocation. In that case the program has not started; the package reason in the note is decisive. See the [Registry lifecycle policy](/docs/toolchain/registry/) and [`vix run`](/docs/toolchain/commands/run/).

## Example

```text
error[R0000]: No native vix.toml or external CMake project was discovered.
```

This was observed from `vix build` in an isolated directory with no project file. The command exited with status 1 without starting compilation. Another observed case was `error[R0000]: Project contains both vix.toml and CMakeLists.txt; project authority is ambiguous.`

## What to check

For the first example, run from a native or external project, or use `--dir` to select one. For ambiguous authority, remove or relocate one of the two project files after deciding which build system owns the directory. Other `R0000` instances require their own message and evidence; there is no universal correction.

## Limits of this classification

The `R` category does not prove that the built application executed, or that an error came from its runtime. Corroborated sanitizer attribution is implemented for supported POSIX report destinations. Windows sanitizer report attribution remains unsupported: preserve raw backend output. Same-privilege child code can forge artifacts; operational provenance is not authentication. Missing reports, runtime initialization failure, or sanitizer-shaped stdout/stderr do not justify a specialized runtime identity. Source columns are shown only when reported. No source location, caret, explanation, or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not establish a specific cause. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog.hpp — Diagnostic identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L35)
- [Style.hpp — Default runtime diagnostic category](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/Style.hpp#L103)
- [BuildCommand.cpp — Ambiguous project authority](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp#L5556)
- [BuildCommand.cpp — Missing project](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp#L5776)
- [CLI.cpp — Diagnostic emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp#L493)
- [TestsCommand.cpp — Test command failure](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp#L257)
- [RunProcess.cpp — Owned process failure](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunProcess.cpp#L194)
- [SanitizerDiagnostic.cpp — Sanitizer classification](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L63)
- [RawLogDetectors.cpp — Raw report detection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/RawLogDetectors.cpp#L716)
- [RuntimeRuleUtils.cpp — Runtime rule matching](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/errors/runtime/RuntimeRuleUtils.cpp#L527)

<a id="related-diagnostics"></a>

## Related documentation

- [R1004 — Use of freed heap memory](/docs/diagnostics/R1004/)
- [R2001 — Signed integer overflow](/docs/diagnostics/R2001/)
- [R3001 — Data race](/docs/diagnostics/R3001/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Diagnostic presentation](/docs/diagnostics/presentation/)
