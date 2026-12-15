# G1001: Invalid Registry routing configuration

`registry.invalid_directory` is a registry diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The logical Registry routing directory is invalid, so Vix cannot select a trustworthy metadata authority from it. Correct the registry identity and location configuration rather than treating this as a package version or Git transport failure.

## Required evidence

Registry routing directory invalid. Supported evidence sources: Vix.cpp Registry configuration. Permitted severities: error.

## Common cause

Registry routing configuration is invalid or ambiguous.

## Example

If a configured Registry has no usable identity or metadata location, Vix cannot construct its routing directory. Correct the public [`registries.toml`](/docs/toolchain/manifests/registries-toml/) configuration and retry the operation. No live Registry change is needed to diagnose this local configuration error.

## What to check

Provide a valid unique registry ID and supported nonempty metadata locations; remove duplicate locations. Keep content mirrors separate from metadata authority.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not imply Git failure. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L63)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L145)

<a id="related-diagnostics"></a>

## Related documentation

- [G0000](/docs/diagnostics/G0000/)
