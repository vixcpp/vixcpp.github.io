# Measuring the complete development loop

The performance research framed a developer-facing metric: the time from an edit to the next running program or useful diagnostic. Compiler time is only part of that interval. Project discovery, dependency checks, build-context selection, backend startup, artifact lookup, process launch, output capture and diagnostic presentation may all contribute.

## A measurement must describe its boundary

An unchanged source file can avoid compilation yet still spend time validating a cache fingerprint or launching the resulting program. A no-op project build can still invoke a backend. Conversely, a cold compile may include one-time setup that should not be attributed to every run. The archived research identified these paths and proposed measuring cold, cached and one-file incremental cases separately.

The document included timings supplied by a developer's local runs. Engineering automation did not independently execute those measurements, and their source revision predates the current audited Toolchain. They are not current release benchmarks. The [Benchmarks](/engineering/benchmarks/) page therefore does not publish them as performance claims.

## Correctness constrains optimization

An incremental shortcut is valid only if it detects relevant changes in source, headers, compiler identity, SDK, package graph, configuration and diagnostic mode. A faster apparent no-op result is a defect if it reuses stale output. The build-state research consequently treated context identity and cache invalidation as correctness questions before performance questions. It also distinguished Vix's orchestration overhead from backend compile and link freshness.

The practical research conclusion was methodological: measure the complete loop with a defined workload and environment, then improve the measured bottleneck without weakening diagnostic behavior or artifact validity. No universal millisecond target or comparative superiority claim followed from the historical numbers.

Source: `VIX_PERFORMANCE_CONTRACT_RESEARCH.md`, a research record that explicitly froze no performance contract. See [build-state ownership](/engineering/decisions/build-state/) and [native build evolution](/engineering/evolution/native-build-engine/) for the related architectural decisions.
