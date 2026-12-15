# R3002 — Mutex unlock without ownership

`runtime.mutex_unlock_without_ownership` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

ThreadSanitizer reported a mutex unlock for which ownership was not established. Its wording may cover an unlocked mutex or unlock by the wrong thread; Vix does not claim to distinguish those cases when the report does not.

## Required evidence

Corroborated TSan report of unlock of an unlocked mutex or unlock by a wrong thread. Supported evidence sources: ThreadSanitizer. Permitted severities: error|warning.

## Common cause

Examples include calling `pthread_cond_wait` without first owning its mutex, unlocking a mutex twice, or unlocking a mutex from another thread.

## What to check

Lock the mutex before waiting and keep the lock owned across the condition-variable wait call. Check the synchronization protocol and each API's ownership rules; a lock alone does not make an incorrect condition predicate safe.

## Related diagnostics

[R3001](/docs/diagnostics/R3001/) covers data races. [R0000](/docs/diagnostics/R0000/) is the fallback for unsupported or uncorroborated runtime reports.

## Limits of this classification

This identity does not claim that a deadlock occurred. ThreadSanitizer availability depends on the host. Arbitrary application stderr, a matching phrase without report provenance, and a process signal are insufficient. Same-privilege child code can forge report artifacts. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: TSan wording does not distinguish the two alternatives. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

## Source at the documented revision

[Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L56). [Classification or emission: `src/diagnostics/SanitizerDiagnostic.cpp`](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L110).
