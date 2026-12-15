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

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove intent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Verified Toolchain execution

In a temporary directory, `vix.toml` began with an unterminated `[project` table header. Using the published Linux x86-64 Vix 3.0.0 archive, `vix install --offline` exited with status 1 and wrote:

```text
error[M1001]: Error while parsing table header: expected ']', saw '\n'
  --> vix.toml:1:9
```

With the same malformed file, `vix build` exited with status 2 and reported `B0000` with the parser error as a note. The command path therefore affects which outer diagnostic identity is visible; the parser evidence is retained.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L38)
- [`src/diagnostics/IssueAdapters.cpp` — Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93)

<a id="related-diagnostics"></a>

## Related documentation

- [M0000](/docs/diagnostics/M0000/)
- [M1002](/docs/diagnostics/M1002/)
