# Building from a native project model

A native Vix project describes targets and dependencies in `vix.toml`. The project model should not be defined by whichever backend happens to execute a build. Earlier Vix versions translated that model into generated CMake input. The developer did not need to maintain a CMake project, but native builds still passed through a generated backend representation.

Direct planning changed the boundary. A planner can turn the validated project graph into compile, archive and link tasks; an execution engine then schedules those tasks according to dependencies. This separates **what** a project means from **how** work is scheduled. External CMake projects remain a compatibility case with their own configuration and artifact discovery semantics.

```text
vix.toml → validated target graph → build plan → scheduled tasks → artifacts
```

## What a planner must preserve

The translation is more than producing compiler command lines. A target graph must preserve dependencies, library order, include and link usage, SDK metadata, diagnostic mode, target ABI and selected configuration. A package graph adds another layer of resolved identities and build requirements. If the planner omits one of these, the direct path may build a simple local executable while silently producing the wrong result for a larger project.

An early opt-in direct planner exercised package-free Linux GCC and Clang projects, target dependencies, selected libraries, dependency-file driven reuse and failure cleanup. That was useful evidence for the task graph, but it did not establish equivalence for package graphs, cross-compilation, Windows or macOS. Subsequent integration had to connect packages and installed SDK metadata before the direct path could serve ordinary native projects. The current [native build guide](/docs/toolchain/build-system/) describes the supported workflow.

Incremental compilation adds another invariant: an object can be reused only if its relevant inputs are unchanged. Dependency files help with headers, while compiler, SDK, flags, package and configuration identity still need their own checks. Build context ownership prevents incompatible runs from sharing mutable state. See [build state](/engineering/decisions/build-state/) for that part of the design.

The [NativeBuildPlanner](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp) exposes the current planning boundary in source. A native build engine removes a generated-backend dependency for the native path; it does not make CMake compatibility unnecessary or prove that every external project can be represented as a `vix.toml` manifest.
