# Engineering

Engineering preserves the reasoning and evidence behind Vix. It records research questions, design choices, architectural changes and bounded qualification results. The [documentation](/docs/) explains how to use the current platform; the [API reference](/docs/reference/) and [specifications](/docs/specifications/) state its published interfaces and contracts. An older experiment does not enlarge those contracts.

## Recent publications

- [How Print reached the Standard](/engineering/research/print/) traces its research, candidate and qualification stages.
- [Designing Input around observable outcomes](/engineering/research/input/) explains line and token semantics and distinct failures.
- [Why Args is a borrowed view](/engineering/research/args/) examines ownership and argument representation.
- [The native build engine's evolution](/engineering/evolution/native-build-engine/) follows the path from generated backend input to direct native planning.
- [Qualifying TLS and HTTP as separate Domains](/engineering/qualification/tls-http/) explains the security, protocol and transport boundaries.

These articles were first published on 2026-12-16. Historical source revisions inside them describe the research stage, not the public publication date. [Subscribe to the Engineering feed](/engineering/feed.xml).

## Browse by subject and evidence type

| Subject | Publications |
| --- | --- |
| Standard programming model | [Common model](/engineering/research/standard-model/), [Print](/engineering/research/print/), [Input](/engineering/research/input/), [Args](/engineering/research/args/), [VEP process](/engineering/evolution/vep-process/) |
| Toolchain architecture | [CLI language](/engineering/decisions/cli-language/), [build state](/engineering/decisions/build-state/), [native engine evolution](/engineering/evolution/native-build-engine/), [diagnostics](/engineering/research/diagnostics/) |
| Packages and releases | [Registry identity and trust](/engineering/research/registry-identity-and-trust/), [release artifacts](/engineering/decisions/distribution/), [3.0.0 release qualification](/engineering/reports/vix-3-0-0-qualification/) |
| Communication Domains | [TLS and HTTP qualification](/engineering/qualification/tls-http/) |
| Performance research | [Development latency](/engineering/research/development-latency/), [benchmark policy](/engineering/benchmarks/) |

Browse [Research](/engineering/research/), [Decisions](/engineering/decisions/), [Evolution](/engineering/evolution/), [Qualification](/engineering/qualification/) and [Reports](/engineering/reports/) by their different evidentiary roles. The existing [Proposals](/engineering/proposals/), [Papers](/engineering/papers/) and [Benchmarks](/engineering/benchmarks/) routes remain available; no proposal, paper or performance result is invented to fill them.

## Reading a historical record

Each publication identifies its source documents and status. A research baseline, a candidate implementation, an accepted design and a qualified release are different claims. If an article discusses historical behavior, follow its links to the current documentation before relying on that behavior in a program. The archive itself remains outside the published site because many records include private paths, internal fixtures or superseded claims.
