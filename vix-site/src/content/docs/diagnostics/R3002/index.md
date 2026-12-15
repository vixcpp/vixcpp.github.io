# R3002: Mutex unlock without ownership

`runtime.mutex_unlock_without_ownership` is a runtime diagnostic identity. This numeric assignment remains provisional pending owner review; its meaning must not be reused for another condition.

## Meaning

ThreadSanitizer reported a mutex unlock for which ownership was not established. Its wording may cover an unlocked mutex or unlock by the wrong thread; Vix does not claim to distinguish those cases when the report does not.

## Required evidence

Corroborated TSan report of unlock of an unlocked mutex or unlock by a wrong thread. Supported evidence sources: ThreadSanitizer. Permitted severities: error|warning.

## Common cause

Examples include calling `pthread_cond_wait` without first owning its mutex, unlocking a mutex twice, or unlocking a mutex from another thread.

## Example

This fragment violates `std::mutex` ownership; the current thread never locked `mutex`:

```cpp
std::mutex mutex;
mutex.unlock(); // Invalid: this thread does not own the mutex.
```

It is an illustration of the reported condition, not a program to run. The supported TSan classification depends on a corroborated report; this source shape alone does not guarantee a particular diagnostic on every host.

## What to check

Lock the mutex before waiting and keep the lock owned across the condition-variable wait call. In ordinary C++, `std::unique_lock<std::mutex>` can express this ownership while calling `std::condition_variable::wait`. Check the synchronization protocol and its predicate; a lock alone does not make an incorrect condition predicate safe.

## Limits of this classification

This identity does not claim that a deadlock occurred. ThreadSanitizer availability depends on the host. Arbitrary application stderr, a matching phrase without report provenance, and a process signal are insufficient. Same-privilege child code can forge report artifacts. See [presentation and evidence policy](/docs/diagnostics/presentation/).

The catalog also records: TSan wording does not distinguish the two alternatives. When the evidence is weaker, Vix.cpp retains the original compiler, process, or package information and uses the appropriate generic fallback.

<a id="source-at-the-documented-revision"></a>

## Source code

- [Catalog identity](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/diagnostics/Catalog.hpp#L56)
- [`src/diagnostics/SanitizerDiagnostic.cpp`: Classification or emission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/diagnostics/SanitizerDiagnostic.cpp#L110)

<a id="related-diagnostics"></a>

## Related documentation

- [R3001](/docs/diagnostics/R3001/)
- [R0000](/docs/diagnostics/R0000/)
