# M1001: Malformed TOML syntax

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

With this file as `vix.toml`, the installed `vix 3.0.0-dev.127227c` CLI on Linux x86-64 returned status 1 for `vix install --offline` and printed:

```console
error[M1001]: Error while parsing string: unescaped control characters other than TAB (U+0009) are explicitly prohibited
  --> vix.toml:3:19
```

The parser reports the malformed string before later manifest validation. The exact parser wording can change with the bundled TOML parser revision.

## What to check

Close the string: `name = "example"`. Syntax repair does not imply that all manifest fields are valid.

## Limits of this classification

The code applies only where the existing adapter establishes its category/identity. Other routes can preserve a category fallback and the original structured issue. No source location, caret, explanation or corrective edit is invented when evidence is insufficient. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: does not prove intent. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L38)
- [`src/diagnostics/IssueAdapters.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/IssueAdapters.cpp#L93)

<a id="related-diagnostics"></a>

## Related documentation

- [M0000](/docs/diagnostics/M0000/)
- [M1002](/docs/diagnostics/M1002/)
