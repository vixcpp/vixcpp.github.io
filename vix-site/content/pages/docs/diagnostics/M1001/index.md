# M1001 — Malformed TOML syntax

`manifest.toml_syntax_error` is a manifest diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

The TOML parser rejected the file before its declarations could be interpreted as a valid Vix manifest. Correct the reported syntax location first; the code does not imply that any particular target or dependency was intended.

## Required evidence

TOML parser reports a syntax error. Supported evidence sources: Vix.cpp parser. Permitted severities: error.

## Common cause

Malformed TOML syntax, such as an unterminated string.

## Example

```text
format = 1
[project]
name = "unfinished
```

This is a representative input or fixture, not a transcript of a successful external operation.

## What to check

Close the string: `name = "example"`. Syntax repair does not imply that all manifest fields are valid.

## Related diagnostics

[M0000](/docs/diagnostics/M0000/), [M1002](/docs/diagnostics/M1002/)

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove intent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L38). [Classification or emission: `src/diagnostics/IssueAdapters.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93).
