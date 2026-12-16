# Benchmarks

Performance claims need a workload, an environment and a measurement boundary. Build time, cached execution, incremental compilation, runtime throughput and memory use answer different questions. A single number cannot represent them all.

The [public benchmark sources](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/benchmarks) define initial Toolchain and Files workloads and raw-result formats. They are a starting point for reproducible experiments, not a published comparative performance result. No current-release performance table is published here until the exact source revision, compiler, hardware, operating system, cache state, repetitions and raw observations can accompany it.

[Measuring the time from edit to evidence](/engineering/research/development-latency/) explains why development latency is broader than compiler time. The [native build engine article](/engineering/evolution/native-build-engine/) discusses the correctness constraints on caching.
