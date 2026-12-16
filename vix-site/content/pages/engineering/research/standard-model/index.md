# Finding a common programming model

The Standard research asked which ideas must retain the same meaning when different Vix Domains implement different kinds of work. It did not seek one universal class hierarchy. A file, process, connection and execution resource have different interfaces, yet their users still need to reason about ownership, completion, failure and cancellation without learning contradictory definitions in each Domain.

## Shared semantics without identical APIs

The archived scope and principles distinguished a resource from an operation and an activity. A resource has a meaningful lifetime. An operation attempts finite work and reaches one logical terminal completion. An activity can continue and produce many events or operations. A C++ object may represent any of these, but its representation does not alone establish the semantic contract.

Ownership was another central distinction. A component may retain a reference or shared pointer so an execution resource stays alive while it uses it. That storage choice does not necessarily authorize the component to stop the resource. Access and lifecycle authority have to be specified separately. The same reasoning applies to borrowed buffers, transports and provider contexts.

The proposed common model treats a cancellation request as a request, not as proof that work has already stopped. A deadline is a condition for an operation's completion policy, not a promise of instantaneous interruption. A failure after partial progress cannot simply be erased by retrying. Those principles informed the current Domain contracts, but the exact outcome of an operation remains in its API and Domain documentation.

## Capabilities, providers and profiles

The research separated the meaning of a capability from the mechanism that provides it. Different operating systems may use different schedulers or I/O facilities while exposing a similar capability. A profile would state which capabilities an environment guarantees. The archived profile and conformance chapters are proposals and research, so their terminology should not be read as proof that a complete public profile system ships today. [Current platform support](/docs/platforms/) describes the verified environments and limits.

## What became public?

Some Standard ideas have concrete current interfaces, including [results](/docs/reference/standard/types/result/), [errors](/docs/reference/standard/types/error/), [completion](/docs/reference/standard/types/completion/), [cancellation](/docs/standard/completion-cancellation/) and [time](/docs/standard/time/). Other archived normative wording was never incorporated into a published Standard revision. A `MUST` in an unadopted research document is a proposed requirement, not a current guarantee. The [VEP process](/engineering/evolution/vep-process/) explains the intended route from research to normative integration.

This article synthesizes `standard/00-scope.md`, `standard/02-principles.md`, the foundation and execution chapters, and the conformance drafts. It preserves their design rationale while leaving current contracts to the [Standard documentation](/docs/standard/) and relevant API pages.

The audited source's [Completion header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp) shows one concrete interface; it does not implement the entire historical semantic proposal.
