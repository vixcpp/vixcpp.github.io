# Who owns build state?

The build-state research separated two kinds of files in a Vix project. Source and authoritative configuration belong to the developer. Generated objects, dependency files, build graphs and caches are consequences of a selected build context. Vix can manage those consequences without claiming ownership of an unrelated `build/` directory or a root-level `compile_commands.json` that the developer created.

## The context problem

An incremental result is reusable only when the inputs that made it valid are still compatible. Configuration, platform, compiler, diagnostic instrumentation and backend selection can all change the result. The historical contract therefore called for context isolation under project-local `.vix/` state, with a deterministic context identity and an inspectable description. Different target names in one compatible graph need not create different contexts. Arbitrary CMake configuration arguments for an external project may require separate contexts.

This is an ownership rule as well as a cache rule. `--clean` must not recursively delete a conventional user-owned build tree merely because it has a familiar name. Package materialization and lock state are also different from disposable build output. Failed configuration should not cause stale artifacts to be presented as successful results.

The archived `VIX_BUILD_STATE_CONTRACT.md` recorded a frozen design at its time, including layout examples. Exact directory names and cache keys remain implementation details unless the current public Toolchain documentation promises them. The [build guide](/docs/toolchain/commands/build/) is the current interface for users; the historical contract explains the reasoning behind it.

## From generated backends to a native engine

Earlier native projects generated CMake input inside Vix-owned state. The December 2026 planner experiment assembled compile, archive and link tasks directly from the native manifest, using the Engine for dependency scheduling. At that stage the direct planner was opt-in and package-free; it did not establish equivalence for Registry packages, all SDK components or cross-platform builds. Later Toolchain revisions must be judged on their own source and tests. The experiment matters because it shows that native project semantics and a particular build backend are separate design concerns.

This decision is based on `VIX_BUILD_STATE_RESEARCH.md`, `VIX_BUILD_STATE_CONTRACT.md`, `vix3-native-build-planner-2026-12-10.md` and the later Toolchain records. See [native build evolution](/engineering/evolution/native-build-engine/) and [the current Toolchain overview](/docs/toolchain/).

The audited [NativeBuildState implementation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildState.cpp) shows how one current CLI revision stores native context state.
