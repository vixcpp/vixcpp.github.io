# The Vix Evolution Proposal process

A Vix Evolution Proposal, or VEP, addresses a change whose meaning should survive a particular implementation. The historical Standard evolution documents proposed this process to prevent a local provider or API experiment from becoming an accidental platform guarantee. This page explains that proposed process; it does not claim that a numbered VEP registry or final governance authority already exists.

## When a proposal is needed

The question is whether a change alters what programmers or conforming implementations may rely on. Ownership, cancellation, completion, deadlines, capabilities, provider requirements and conformance are examples. An internal refactor or a faster algorithm that preserves the contract usually needs engineering review but no VEP.

Research comes first when the problem is not yet understood. It may compare incompatible models and may conclude that the Standard should stay as it is. An implementation experiment remains evidence, even if it is merged. It does not become normative merely by existing in a repository.

## Proposed path

```text
Observation → Research → Draft VEP → Review → Decision
    → Standard integration → Implementation → Conformance tests → Release
```

The decision may reject or withdraw a proposal, returning the subject to research. An accepted proposal records an approved semantic direction; implementation and qualification can still be incomplete. The applicable Standard revision, after integration, states the normative behavior. Conformance tests then check that implementations satisfy that behavior. A release may claim the revised contract only at the relevant stage.

## Status has a precise meaning

| Status | Meaning in the historical process design |
| --- | --- |
| Draft | Work in progress; questions and design may change. |
| Under Review | Mature enough for a semantic decision, without implying likely acceptance. |
| Accepted | Approved direction; not necessarily implemented or yet integrated into the Standard. |
| Rejected | Considered and not adopted; retained with its reasoning. |
| Withdrawn | No longer being pursued by its author or responsible maintainers. |
| Superseded | Replaced by a later proposal; the applicable Standard revision decides which semantics apply. |

Only an **Accepted** VEP incorporated into the applicable Standard revision has normative effect. The process documents recommend recording motivation, current behavior, alternatives, compatibility, migration, implementation experience and conformance consequences before making that decision. A public VEP should keep its later decision separate from its original research date and implementation status.

## Governance still to establish

The archived process leaves the permanent VEP location, identifier allocation, review period, acceptance authority, consensus rule and packaging into Standard releases open. Repository write permission alone is not a semantic acceptance rule. Until these questions are resolved publicly, this page describes a proposed workflow, not a complete governance charter. No existing historical note is silently treated as an accepted VEP.

## Sources and current contracts

This account is based on the historical `standard/evolution/README.md` and `standard/evolution/vep-process.md`. They contain proposed normative language but are not automatically incorporated into the current Standard. Consult [Specifications](/docs/specifications/), [Standard](/docs/standard/) and the [API reference](/docs/reference/standard/) for the published platform contract. See [Engineering decisions](/engineering/decisions/) for the relationship between design records and current behavior.
