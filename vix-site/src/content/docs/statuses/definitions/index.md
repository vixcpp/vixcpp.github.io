# Status definitions

Status describes a specific version, platform, configuration and behavior. Status is not severity. The terms below describe three different dimensions.

## Behavior status

### Known issue

A confirmed behavior differs from the intended contract under the stated conditions. It need not affect every use of the release. See [published defects](/docs/statuses/).

### Addressed

The specified defect has a correction in the named release. Other limitations may still apply.

### Limitation

A documented guarantee has a boundary or an operation is deliberately constrained. A limitation does not imply a software defect.

### Under investigation

The outcome remains unconfirmed. The entry identifies the open question and its scope; it does not establish that the behavior is safe or defective.

## Qualification status

### Tested

The stated behavior passed a specified test in the named environment. This describes evidence, not support on every host.

### Partially tested

Some stated aspects passed; others remain untested. The entry identifies both.

### Not verified

Available evidence does not establish the behavior in the named environment. Not verified differs from Unsupported, which is an explicit product boundary.

## Capability support status

### Supported

The product documents the capability for the stated version and platform under its published contract. Support does not promise defect-free behavior or universal binary compatibility.

### Experimental

The capability is available with an evolving contract or narrower stability expectation. The automatic [`vix upgrade`](/docs/toolchain/commands/upgrade/) workflow is one example.

### Unsupported

The product explicitly excludes the capability in the stated context. This is stronger than missing qualification.

## Reading status tables

Behavior, qualification and support are independent. Read the version, scope, observable behavior and remaining limits with each status. A release page alone does not establish a maintenance period.
