# Measuring the time from edit to evidence

A developer does not experience compilation as a single compiler process. The useful interval begins after a source change and ends when the next program runs or a meaningful diagnostic appears. Project discovery, package resolution, context selection, cache checks, compiler startup, linking, process launch and diagnostic rendering may all fall inside that interval. Optimizing one step without measuring the whole path can make a local benchmark look better while leaving the workflow unchanged.

The relevant workloads are different:

| Workload | What it reveals |
| --- | --- |
| First run of one source file | Setup, compilation, linking and execution. |
| Cached run of unchanged source | Fingerprint validation, artifact lookup and launch overhead. |
| Native project with no changes | Graph validation and no-op build cost. |
| One changed translation unit | Dependency tracking, affected compilation and relinking. |
| Diagnostic build | Cost and fidelity of failure collection and presentation. |

These cases should not be collapsed into one “build time.” A cold cache includes work a warm cache may avoid. A no-op build still needs enough validation to know that it is a no-op. Sanitizer modes alter generated code and may require separate context state.

## An incremental result is a correctness claim

Reusing an object file asserts that all inputs relevant to that object remain compatible. Source and included headers are obvious inputs. Compiler identity, flags, SDK, package graph, target ABI and diagnostic instrumentation can also change the result. A faster cache that misses one of these changes is not an optimization; it is a stale build. This is why [build-context ownership](/engineering/decisions/build-state/) and the [native build engine](/engineering/evolution/native-build-engine/) are also performance concerns.

No historical timing observation establishes current release latency without a matched, reproducible run. The public [Benchmarks](/engineering/benchmarks/) page explains the evidence needed before a comparative result is presented. For now, the engineering result is a measurement boundary: assess the complete edit-to-evidence path, report the cache state and workload, and keep correctness checks in the measured path. The current [Toolchain guide](/docs/toolchain/) describes supported workflows rather than promising a fixed latency.
