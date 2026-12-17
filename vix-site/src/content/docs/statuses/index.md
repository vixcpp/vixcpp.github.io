# Vix Technical Status

Published issues and limitations for Vix releases. Select a version to see its records.

<!-- TECHNICAL_STATUS_REGISTRY -->

## Status definitions

Vix uses separate terms for observed behavior, test qualification, and capability support. A status applies only to the version, platform, configuration, and behavior named beside it. Read the scope and evidence before applying a table entry to an application.

Status is not severity. **Known issue** says that behavior has been established; it does not rate its impact or identify a security vulnerability. A future severity field can describe impact separately. Where no severity has been assessed, Vix describes the conditions and consequences directly.

## Behavior status

### Known issue

The specified behavior has been reproduced or established from source and relevant evidence, and it differs from the intended contract. Use this term with a precise affected version and conditions. It does not mean every use of the version fails. For example, a Vix 3.0.0 replacement copy to a hard-link alias could truncate the shared file; copying to a distinct file did not require that condition. **Addressed** is used only when the specified behavior has a verified correction.

### Addressed

The specified issue has a correction in the named version, supported by source inspection and a test or qualification that exercises the condition. It does not mean every nearby limitation disappeared or that all platforms were tested. For example, Vix 3.0.1 rejects a same-object `copy_file()` request; that does not make every file update crash-durable.

### Limitation

The named behavior is outside a documented guarantee or is deliberately constrained. Cite the public contract or implementation boundary. A limitation is not necessarily a defect awaiting correction. For example, `remove_tree()` can leave partial deletion after a native error because it is not a filesystem transaction.

### Under investigation

Evidence is incomplete and the outcome has not been classified as a confirmed issue or established limitation. Name the open question and affected scope. This status is not evidence that a defect exists or that the behavior is safe. For example, an unconfirmed platform-specific report should remain under investigation until its conditions and result are established.

## Qualification status

### Tested

A stated behavior passed a specified test in a named environment. Record the test and its platform or configuration. This is narrower than **Supported**, which describes the product's stated capability boundary. For example, a complete host archive tested on its designated CI runner is not thereby tested on every operating-system release.

### Partially tested

Some named aspects passed, while other relevant aspects were not exercised. State both the completed and missing checks. This is not an automatic failure or a universal qualification. For example, target compilation and limited runtime checks do not establish every target execution environment.

### Not verified

The available record does not establish the stated behavior in the named environment. Use this when evidence is absent or insufficient. It is not the same as **Unsupported**: a configuration may work even when it has not been qualified. For example, Android execution on a physical device is not established by a cross-compilation job.

## Capability support status

### Supported

The product documents the capability for the stated version and platform under its published contract. Identify the relevant specification or support statement and applicable qualification. Support does not mean defect-free behavior or universal ABI compatibility. For example, a documented native host distribution may still have a narrower set of tested operating-system versions.

### Experimental

A capability is intentionally available with a stated evolving contract or narrower stability expectation. Cite the product documentation that marks it experimental. It is not automatically defective or untested. For example, the documented automatic `vix upgrade` workflow is experimental; manually extracted archives follow a separate update procedure.

### Unsupported

The product explicitly excludes the capability in the stated context. Cite the contract or platform requirement establishing that exclusion. This is stronger than **Not verified**, which only describes missing evidence. For example, an operation expressly unavailable on a target must report that boundary rather than be labeled merely untested.

## Reading status tables

Status labels describe a single dimension. The **Scope** column names affected platforms or conditions; **Behavior** describes the observable result; **Remaining limits** records boundaries that still apply. Qualification entries should identify what was actually exercised. A release page does not establish a support period or end-of-life date unless a separately published policy does so.
