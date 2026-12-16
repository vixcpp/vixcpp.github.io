# Turning tool output into a useful diagnostic

A compiler reports a failed build through an exit status and bytes written to output streams. A developer needs more: the failing source location, the condition, the responsible tool, and a reason to trust that interpretation. Treating every line of stderr as a Vix error would be easy to implement and often wrong. A warning may appear on stderr during a successful build; an unfamiliar compiler may phrase a familiar failure differently; a linker may report a symbol without a source line.

Vix's diagnostic architecture separates four layers:

```text
Tool invocation and outcome
    → captured stdout and stderr
    → interpreted findings with evidence
    → human-readable presentation
```

An interpreter can add a structured finding when the evidence supports one. The original tool output remains valuable when no rule fits or when a rule is uncertain. This prevents a presentation layer from becoming the sole record of what the compiler actually said.

## Identity requires evidence

A diagnostic identity should denote a defined condition, not a guess derived from a broad substring. For example, “undefined reference” from a supported linker may support a linking category; an arbitrary mention of those words in another tool's text does not. The authoritative [diagnostic catalog](/docs/diagnostics/) lists supported identities. Interpretation rules, language variants and display helpers may outnumber public identities, so counting rules is not counting diagnostic codes.

Location has the same problem. A file and line supplied by the compiler are direct evidence. A line inferred from a build log or reconstructed after reading a possibly changed source file is a different observation. Keeping provenance allows the presentation to avoid a precise-looking but unsupported location. It also makes the raw compiler message available for cases where the structured finding cannot represent every detail.

Exit status, termination signal, stdout, stderr and interpreted findings should remain conceptually separate. A process can fail without a recognizable diagnostic; a compiler can emit warnings and still exit successfully. If streams are merged before capture, their original attribution may be unrecoverable. The current [Diagnostic representation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Diagnostic.hpp) shows the structured side of the design, while the [Toolchain diagnostics guide](/docs/diagnostics/) describes what users can rely on.

## Interpretation is deliberately incomplete

Compiler families, versions, locales and build backends differ. A parser that recognizes one form of a message cannot promise to classify every equivalent failure. A failure with no structured identity is still a failure; raw evidence and the process outcome must remain inspectable. Conversely, a Vix diagnostic identity does not replace a compiler's detailed explanation when the latter carries important context.

This design favors honest uncertainty over fabricated certainty. It also lets presentation evolve separately from collection and classification. The remaining engineering work is to keep each interpreter tied to verified tool output and to test the actual compiler and platform combinations that Vix claims to support.
