# A0000: CLI argument diagnostic

`arguments.unrecognized` is an argument diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

Vix rejected the command line before it could perform the requested operation. The reported argument or command scope is authoritative; this fallback does not imply that source compilation, a package transaction, or a project build began.

## Required evidence

Argument issue without a supported narrower predicate. Supported evidence sources: Vix.cpp argument parser. Permitted severities: error|warning|note.

## Common cause

Examples include an unknown command, unsupported option, missing required argument or conflicting arguments. The original parser issue and command context determine the cause.

## Example

`vix build --definitely-unknown` returned status 2 with the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64. It wrote the following to stderr:

```text
error[A0000]: Unknown build option: --definitely-unknown
  = help: Use: vix build --help
```

The parser rejected the token before attempting a build; no source location is available or needed.

## What to check

There is no universal correction. Address the observed issue after reviewing its evidence. Do not change source or configuration based only on this fallback code.

## Related diagnostics

No separate precise argument code is proposed. Domain-specific failures retain their own category.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not imply a build failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog.hpp, line 42](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L42) declares the identity and required evidence.
- [`src/CLI.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp#L190)
- [`src/project/native/NativePackageInstallCommand.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp#L87)
- [`src/plugins/Managed.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp#L64)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L49)

## Related documentation

- [Diagnostics](/docs/diagnostics/)
