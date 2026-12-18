# Vix Evolution Proposals

A **Vix Evolution Proposal** (VEP) records a decision about public semantics that developers or conforming implementations may rely on. Research tests a question; a VEP resolves a proposed rule; a specification states applicable normative requirements; implementation and release qualification establish when software provides the behavior. These records have different authority.

A VEP is normally required for a meaningful change to resource ownership, borrowing and lifetime rules, cancellation or deadlines, operation completion, error or fault semantics, cross-Domain behavior, Provider capabilities, Standard conformance or profiles, foundational abstractions, or deliberately breaking public semantics. Ordinary bug reports, compatible corrections, feature requests and internal refactors do not require one unless they expose a foundational contract decision.

## From observation to release

1. Report the observed problem or discuss an idea. State the current behavior and affected scope.
2. Research the problem and alternatives. A prototype may provide evidence but does not establish a public contract.
3. Write a Draft using the [canonical template](https://github.com/vixcpp/vix/blob/main/veps/TEMPLATE.md). Allocate the next permanent `VEP-NNNN` identifier in the [source index](https://github.com/vixcpp/vix/blob/main/veps/index.json) when the draft enters the repository. `VEP-0001` and `VEP-0002` illustrate the format; neither number denotes a published proposal until it appears in the index.
4. Open a public [Ideas discussion](https://github.com/vixcpp/vix/discussions/categories/ideas) and link it from the proposal. When the problem, alternatives and compatibility effects are ready, mark it Under Review.
5. Record objections, revisions and the maintainer decision. Acceptance approves a semantic direction, not a finished implementation.
6. Where applicable, integrate accepted semantics into a separately published Standard revision. Implement them, add conformance tests, qualify the applicable platforms and identify the first stable release that provides them.

The [public proposal index](/engineering/evolution/proposals/) shows numbered records and their states. The Vix source repository holds the canonical proposal files and index; the website index is a validated snapshot of those records, not another decision authority.

## Proposal states

| State | Meaning |
| --- | --- |
| Draft | The problem and design are being developed. No decision is implied. |
| Under Review | The proposal is ready for a public semantic review and a maintainer decision. |
| Accepted | The semantic direction was approved. Specification, implementation and qualification may remain. |
| Rejected | The direction was considered and not adopted; the rationale remains public. |
| Withdrawn | The author or maintainer ended the proposal without adoption. |
| Superseded | A later numbered proposal replaces this record; the applicable specification determines the current rule. |

Implementation progress is tracked separately as Not started, In progress, Implemented, Qualified or Released. A merged implementation does not change a VEP’s decision state by itself. A Draft is not a normative specification, and an Accepted VEP is not automatically a stable public feature.

## Review and decision

Anyone may propose a VEP. The primary maintainer decides after considering the proposal, technical evidence, alternatives and public discussion. Reactions or vote counts do not decide semantics. An ordinary mature proposal normally receives about **14 days** of public review; a major semantic or compatibility change normally receives about **28 days**. These are review targets, not forced decision deadlines. A substantive revision restarts or extends review and records the revised date.

The proposal retains objections, alternatives, decision rationale and date. Rejected and withdrawn records remain indexed; allocated identifiers are never reused. A superseded proposal links to its successor. The [compatibility policy](/docs/project/compatibility/) defines the dimensions a proposal must assess. The [release planning page](/releases/schedule/) records announced plans without promising delivery of an accepted VEP; [release pages](/releases/) identify actual publication. Private vulnerability details belong in the [security reporting process](https://github.com/vixcpp/vix/blob/main/SECURITY.md), not a public VEP discussion.
