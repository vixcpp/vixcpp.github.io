# From process output to a diagnostic

A compiler or linker process produces bytes and an exit status. Those bytes are evidence, not yet a stable Vix diagnostic identity. The diagnostics research examined how to interpret that evidence without losing its source, location, severity or raw form. It also found that several existing interpreters rendered directly to an output stream, which made it difficult to distinguish classification from presentation.

## Identity and evidence

A useful diagnostic needs a verified identity for the condition being reported. Compiler text may identify a syntax error, a missing symbol or a backend-specific failure, but an arbitrary line of text cannot safely be promoted to a Vix code simply because it matches a broad phrase. The research therefore treated tool output, process outcome, parsed finding and rendered explanation as separate layers. The raw evidence remains relevant when a parser cannot confidently classify a case.

Source positions also have provenance. A line and column from the compiler, a path inferred from a build log, and a frame reconstructed from a local file are not interchangeable observations. The file may even have changed between compilation and rendering. The design work called for preserving this distinction instead of manufacturing precision that the evidence did not contain.

## Output is not one uniform channel

Build tools, runtime processes and sanitizers use stdout and stderr differently. Exit status and signal termination add further context. Merging streams can destroy ordering and attribution; treating every stderr line as a Vix error can misclassify ordinary tool output. The diagnostics convergence work explored a structured boundary that can retain raw stdout, stderr and outcome while allowing specialized interpreters to add findings. It did not establish that every installed Toolchain path preserves every distinction.

The archived `rule-inventory.md` counts 129 interpreter components in one research snapshot. Those components are **not** 129 independent public diagnostic identities. The current [diagnostic catalog](/docs/diagnostics/) and [reference coverage inventory](/docs/reference/coverage/) are the places to check actual supported codes.

## Status and sources

This article synthesizes `vix-diagnostics-architecture-audit.md`, `vix-diagnostics-convergence-research.md`, `vix-diagnostics-semantic-contract.md`, `vix-diagnostics-final-qualification.md` and the historical diagnostics inventory. Some were proposals; later reports describe bounded implementation validation. Their local test results do not prove equivalent interpretation for every compiler, platform or failure mode. See [Toolchain diagnostics](/docs/diagnostics/) for the current user-facing behavior.

The audited [Diagnostic value header](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Diagnostic.hpp) is one current representation of a structured finding.
