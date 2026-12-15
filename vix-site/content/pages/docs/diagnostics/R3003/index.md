# R3003 — Lock-order inversion

`runtime.lock_order_inversion` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

ThreadSanitizer observed incompatible lock acquisition orders and reported a potential deadlock cycle. The code identifies a lock-order hazard, not proof that the program reached an actual deadlock.

## Required evidence

Corroborated TSan lock-order-inversion report. Supported evidence sources: ThreadSanitizer. Permitted severities: error|warning.

## Common cause

One path acquires mutex A before mutex B while another path acquires B before A. Even sequential acquisition paths can establish the inversion without blocking.

## What to check

Choose one lock acquisition order and apply it consistently. For simultaneous ownership of multiple mutexes, use a lock operation that coordinates them safely. Review the two reported locations before editing application synchronization.

## Related diagnostics

[R3001](/docs/diagnostics/R3001/) covers data races. [R3002](/docs/diagnostics/R3002/) covers unlocking without established ownership. [R0000](/docs/diagnostics/R0000/) is the fallback when no specialized interpretation is supported.

## Limits of this classification

This identity must never be titled “deadlock” because the report says potential deadlock. A silent or blocked application alone does not establish a lock-order inversion. ThreadSanitizer availability and lock-order detection depend on the host and runtime options. Arbitrary application stderr is insufficient, and same-privilege child code can forge report artifacts. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: potential deadlock report does not prove an actual deadlock. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L57). [Classification or emission: `src/diagnostics/SanitizerDiagnostic.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L116).
