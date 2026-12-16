# How a programming model should evolve

A local implementation change can accidentally become a platform expectation. Once programs depend on an observed behavior, changing it later may be costly even if no specification ever promised it. Vix Evolution Proposals, or VEPs, are intended to put semantic changes through explicit review before they enter the Standard.

A VEP is appropriate when a change alters what programs or conforming implementations may rely on: ownership, completion, cancellation, deadlines, capability requirements or cross-Domain behavior. A refactor that preserves those contracts still needs engineering review, but it need not redefine the programming model.

```text
Observation → Research → Draft VEP → Review → Decision
    → Standard integration → Implementation → Conformance tests → Release
```

Research may find that no change is needed. A prototype can supply evidence during review, but merging a prototype does not itself change the Standard. Acceptance approves a semantic direction; it does not certify that the code is complete or qualified. Normative behavior begins when the accepted change is incorporated into the applicable Standard revision. Conformance tests then check implementations against that revision. The release identifies when users may rely on the result.

## Proposal states

| State | Meaning |
| --- | --- |
| Draft | The problem and design are still being developed. |
| Under Review | The proposal is ready for a semantic decision. |
| Accepted | The direction is approved; integration and implementation may remain. |
| Rejected | The direction was considered and not adopted. |
| Withdrawn | The proposal is no longer being pursued. |
| Superseded | A later proposal replaces it; the applicable Standard decides the current rule. |

Keeping a rejected proposal can be useful. It preserves the reasoning against an attractive but flawed approach. A proposal should distinguish motivation, alternatives, compatibility consequences, implementation experience and conformance consequences so a later review can understand the decision.

The permanent public proposal location, identifier allocation, review period and final decision authority have not yet been established as a complete governance policy. Until that governance is settled, this page explains the intended semantic review path, not a claim that every step is already operating as a formal public process. Current contracts remain in [Specifications](/docs/specifications/), [Standard](/docs/standard/) and the [API reference](/docs/reference/).
