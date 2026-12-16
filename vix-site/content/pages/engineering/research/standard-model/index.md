# A common model for work across different resources

A file, a process, and a network connection do different work. Their interfaces should reflect those differences. But a program using all three still needs a coherent answer to familiar questions: who owns the resource, when has an operation completed, what remains after cancellation, and which failures can follow partial progress? Vix Standard develops shared vocabulary for those questions without forcing every Domain into one class hierarchy.

A **resource** has a lifetime and may support many operations. An **operation** attempts finite work and reaches a terminal outcome. A continuing **activity** can produce multiple observations over time. Conflating them creates lifetime errors: destroying the object used to submit an operation is not necessarily the same thing as observing that the operation has stopped. The [Completion](/docs/reference/standard/types/completion/) vocabulary gives finite work a place to report its result, while each Domain still defines what success and progress mean for its own resource.

## Authority is distinct from access

A component may hold a shared pointer or a borrowed reference to an execution resource so that it can schedule work. That relationship does not automatically grant authority to shut down the scheduler. Similarly, a TLS session's access to a Network transport is not permission for unrelated code to read plaintext bytes from that transport concurrently. Ownership, borrowing, exclusive use, and lifecycle control are different contracts and should be named separately.

Cancellation makes the distinction particularly clear. Requesting cancellation is an action by one participant; completed cancellation is an observed outcome of an operation. Between them, work can race to finish or transfer some data. A deadline adds a time condition to that reasoning but cannot make an operating system or remote peer stop instantaneously. [Cancellation and completion](/docs/standard/completion-cancellation/) define common terms; the relevant Domain determines which operations observe the request and what resources remain afterward.

## Portable semantics need explicit capability boundaries

A capability describes what an implementation can do; a provider and platform determine how it does it. Two operating systems may expose similar resource operations through different native mechanisms. A portable type name alone cannot establish identical progress, timing or failure behavior. The [platform documentation](/docs/platforms/) records tested environments, while each Domain specifies its own narrower requirements.

Some common concepts have concrete public interfaces: [Result](/docs/reference/standard/types/result/), [Error](/docs/reference/standard/types/error/), [Completion](/docs/reference/standard/types/completion/), cancellation and time. More ambitious ideas, such as a complete cross-platform profile and conformance system, remain design work unless incorporated into a published Standard revision. The [Vix Evolution Proposal process](/engineering/evolution/vep-process/) explains how a semantic change can be considered without making an implementation experiment normative by accident.

The [Completion header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp) is one concrete expression of this model. It does not claim that every operation in every Domain has the same execution mechanism.
