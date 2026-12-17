# Engineering

Vix is a C++ programming platform for native software development. Engineering examines the design questions behind its interfaces and Toolchain: what an operation means, how resources are owned, how builds remain reproducible, and where experimental evidence stops short of a public guarantee.

The [documentation](/docs/) explains how to use Vix. The [API reference](/docs/reference/) gives public declarations and behavior, and [specifications](/docs/specifications/) define established requirements. These publications explain the reasoning and trade-offs that shaped those contracts.

## Recent publications

- [Designing a predictable output interface for C++](/engineering/research/print/) examines formatting, buffering, concurrency and what a successful `print()` call means.
- [Input is a sequence of outcomes, not just text](/engineering/research/input/) explains line and token boundaries, conversion errors and interactive progress.
- [Borrowing process arguments without hiding their lifetime](/engineering/research/args/) compares a view with direct `argv`, span and owning storage.
- [Building from a native project model](/engineering/evolution/native-build-engine/) separates a project's meaning from its build scheduler.
- [Keeping transport, security and protocol boundaries separate](/engineering/qualification/tls-http/) examines the composition of Network, TLS and HTTP.

[Subscribe to the Engineering RSS feed](/engineering/feed.xml).

## Explore by subject

| Subject | Engineering questions |
| --- | --- |
| Standard and API design | [Shared work model](/engineering/research/standard-model/), [Print](/engineering/research/print/), [Input](/engineering/research/input/), [Args](/engineering/research/args/), [VEP process](/engineering/evolution/vep-process/) and [proposal index](/engineering/evolution/proposals/) |
| Toolchain and build systems | [Command language](/engineering/decisions/cli-language/), [build state](/engineering/decisions/build-state/), [native build planning](/engineering/evolution/native-build-engine/), [development latency](/engineering/research/development-latency/) |
| Diagnostics | [From tool output to a diagnostic](/engineering/research/diagnostics/) |
| Packages and distribution | [Package identity and trust](/engineering/research/registry-identity-and-trust/), [host tools and target SDKs](/engineering/decisions/distribution/) |
| Communication and security | [Network, TLS and HTTP boundaries](/engineering/qualification/tls-http/) |
| Release evidence | [Vix 3.0.0 qualification](/engineering/reports/vix-3-0-0-qualification/), [benchmark methods](/engineering/benchmarks/) |

Browse [Research](/engineering/research/), [Decisions](/engineering/decisions/), [Evolution](/engineering/evolution/), [Qualification](/engineering/qualification/) and [Reports](/engineering/reports/) for more focused reading. Published [proposals](/engineering/proposals/), [papers](/engineering/papers/) and [benchmarks](/engineering/benchmarks/) have separate routes so those forms of evidence are not confused with articles.
