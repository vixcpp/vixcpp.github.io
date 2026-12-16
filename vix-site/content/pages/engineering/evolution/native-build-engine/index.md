# The native build engine's evolution

Vix's native project format is `vix.toml`. A native project describes targets and dependencies in that format; an external CMake project is a separate compatibility case. This distinction survived changes in how Vix executes native builds.

The early implementation used generated CMake input to build native manifests. It kept backend state under Vix-owned project directories so the developer did not have to maintain a CMake project just to use Vix. The Toolchain investigation then identified a second question: whether native manifests could be planned directly as compile, archive and link tasks, with the Engine owning their execution and dependency scheduling.

## A deliberately limited planner experiment

The December 10 planner record describes an opt-in path for package-free Linux GCC and Clang projects. It exercised target dependencies, static and shared libraries, selected tests, dependency-file driven object reuse and failure cleanup. It also listed material omissions: package graphs, complete SDK linkage metadata, cross-compilation, macOS and Windows. Its local successes were evidence for that subset, not a reason to silently switch every project to the new backend.

Later records cover package graph translation and installed distribution work. They show the architectural direction: interpret the manifest once, keep build planning distinct from task execution, and retain an adapter for external CMake projects. A backend migration needs behavioral equivalence for supported packages, target types, diagnostic modes and SDK use before the old native path can be removed safely. Cache reuse also requires careful invalidation when source, compiler, SDK or dependency identity changes.

The current [native build documentation](/docs/toolchain/) and [build command](/docs/toolchain/commands/build/) define supported workflows. This article records the development path; it does not claim that every experimental planner capability became a public guarantee. Sources include `vix3-native-toolchain-investigation.md`, `vix3-native-build-planner-2026-12-10.md`, `vix3-native-package-graph-2026-12-10.md` and `vix3-engine-execution-milestone.md`.

The audited [NativeBuildPlanner implementation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp) shows the current task-planning boundary at that revision.
