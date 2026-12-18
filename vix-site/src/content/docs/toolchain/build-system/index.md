# Native build system

A native `vix.toml` describes targets, source files, internal uses, SDK requirements, package uses, and tests. The Toolchain resolves the selected target and its necessary transitive graph, then the native Build Planner gives the Vix.cpp Engine compiler and linker tasks. On Linux x86-64, this is the default native Engine path and it does not generate a temporary CMake project or invoke Ninja. On Linux ARM64, Windows x86-64, and macOS Intel/ARM64, the released native-manifest workflow currently uses the CMake compatibility backend by default. A native project format does not imply the same execution backend on every host. On the Engine path, the Engine owns scheduling, process execution, incremental validation, cancellation, and artifact results; CLI policy determines which target and configuration to request. The generated CMake route delegates compilation and linking to its external backend.

## Target selection and dependency boundaries

Building an application selects the dependency exports it actually uses. A package's own tests, examples, and unrelated executables are not built for an ordinary consumer. Working inside that package's own project retains normal target selection. Static, shared, executable, and interface targets can form a graph; public and private relationships determine what propagates to consumers. A package requirement without a target use does not implicitly link every export into every target.

The SDK advertises versioned component usage metadata to the Linux native planner; the compatibility route uses the installed CMake exports. This resolves include paths, compile definitions, link inputs, and transitive requirements from the installed SDK that matches the CLI. A standalone source has an automatic SDK availability plan, while explicit native target requirements keep their declared public/private boundary. The [manifest reference](/docs/toolchain/manifests/vix-toml/) describes those declarations.

## Incrementality and artifact integrity

On its supported path, the Engine records compiler-generated dependencies rather than deriving the graph from handwritten `#include` scanning. It validates source and header changes, compiler and SDK identities, cache entries, and artifacts before reuse. A warm build can report `Up to date`; an already-built Run can execute without Toolchain chatter. Changing source, transitive headers, compiler mode, or relevant SDK inputs requires a suitable rebuild. Parallel work remains subject to concurrent mutation and safe publication checks.

For a standalone source, Run may keep an internal artifact, whereas Build publishes a verified executable at the requested destination. A failed or cancelled compilation does not destroy an older valid executable. Shared-library consumers can need SDK runtime libraries beside the executable or on a configured loader path. A built binary needs neither the Vix.cpp CLI nor a compiler merely to start, but still depends on its legitimate C++ and system runtimes.

## CMake compatibility

An external CMake project remains an external project and uses the CMake adapter. A native Vix.cpp project whose resolved dependency graph explicitly requires an external CMake-config target selects the temporary CMake compatibility route before compilation. This requirement is found from verified package metadata; On Linux x86-64, CMake is not a silent fallback after an Engine failure or a consequence of merely using the SDK or a native Git package. On other published hosts, native manifests use the generated compatibility backend by default. `-m, --cmake` forwards configuration tokens to an explicit external CMake project; the released Build command rejects it for a native manifest.

Vix 3.0.2 publishes five complete native host archives. This archive qualification does not mean the native Engine planner is the default backend on every host. Native archive qualification covers Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel, and macOS Apple Silicon on their designated CI runners. The bundled Android and WASI target SDKs remain isolated from native link inputs. Cross-compilation requires the chosen target SDK plus a compatible external target compiler, ABI, and runtime environment; release cross-compilation execution was established from the Linux x86-64 host archive. See [platform support](/docs/platforms/) for the evidence boundaries.

## Project discovery and authority

Starting from the selected directory (or the parent of a selected regular file), Vix walks upward until it finds a regular `vix.toml` or `CMakeLists.txt`. A directory containing both markers is ambiguous and fails; it does not silently choose a backend. A standalone C++ source is a separate invocation path and does not need a manifest. This discovery rule matters in nested repositories: the nearest project marker encountered on the upward walk controls the invocation.

A native manifest names its translation units explicitly in `[[targets]].sources`; Vix does not recursively add every source file below the project. A selected executable, static library, or shared library brings in the target uses and package exports on which it depends. An interface target carries usage requirements and has no compiled source of its own. Invalid or cyclic target relationships fail before compilation. Source paths are checked against the project root, including symbolic-link resolution, so a manifest cannot silently claim an arbitrary outside file as project input.

## Build contexts and invalidation

On the Linux x86-64 Engine path, a build context lives under the project's `.vix/build/` directory. Its identity includes configuration, host platform, compiler executable and reported properties, C++ standard library and ABI information, backend identity, and sanitizer mode. A different context does not inherit an old object's validity by filename alone. The planner records exact compiler commands, source paths, generated dependency files, and target outputs. A compiler-generated dependency file contributes transitive headers to object validation; a changed header, command, compiler identity, SDK input, or object invalidates reuse.

The Engine can reuse an object or completed target only when its recorded input and command evidence match and the artifact remains valid. Its tasks may run concurrently when their dependency edges allow it. The displayed activity order follows actual task starts, while elapsed durations can overlap. A warm build can report `Up to date` and a warm Run can execute without another compilation. These observations do not promise byte-for-byte deterministic binaries across compilers, environments, or hosts.

`vix build --clean` removes the selected Vix build context and rebuilds. On the Engine path, the cleanup code verifies the expected context under `.vix/build` and refuses symlink traversal before removal. It is not a request to erase a user's arbitrary project directory, package cache, or external installation. A failed or cancelled task does not publish an incomplete temporary object as a valid final artifact. Build interruption and concurrent invocation remain subject to filesystem and process behavior of the host.

## Tool selection and backend boundaries

The Linux native Engine path requires a GCC or Clang compiler targeting the Linux host architecture. It rejects nonempty `CXXFLAGS` and `CPPFLAGS` rather than ignoring inputs whose effects it cannot incorporate into its plan. Use manifest declarations or supported Toolchain options for inputs the planner can validate. The selected SDK's usage metadata supplies component paths and transitive link requirements; its compiler and ABI identity must be compatible with the selected toolchain.

The generated compatibility backend has different configuration and cache mechanics because CMake and Ninja own part of the operation. It is the current default native-manifest backend on the other four published hosts, and it is selected for an explicitly required CMake-config package on the Linux Engine host. An external `CMakeLists.txt` project is yet another authority: Vix adapts that existing project instead of treating it as a native manifest. A successful build through one backend does not establish that every backend accepts identical compiler flags or emits identical diagnostics.

## Source code

- [ProjectDiscovery.cpp: Project discovery](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [NativeDevelopmentRuntime.cpp: Backend decision](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)
- [NativeBuildPlanner.cpp: Native build planning](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)
- [NativeBuildState.cpp: Build state](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildState.cpp)

## Related documentation

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Platform support](/docs/platforms/)
- [Engineering decision on build-state ownership](/engineering/decisions/build-state/)
- [Native build planning](/engineering/evolution/native-build-engine/)
