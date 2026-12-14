# Native build system

A native `vix.toml` describes targets, source files, internal uses, SDK requirements, package uses, and tests. The Toolchain resolves the selected target and its necessary transitive graph, then the native Build Planner gives the Vix.cpp Engine compiler and linker tasks. On the qualified Linux x86-64 host scope this path does not generate a temporary CMake project or invoke Ninja. The generic Engine owns scheduling, process execution, incremental validation, cancellation, and artifact results; CLI policy determines which target and configuration to request.

## Target selection and dependency boundaries

Building an application selects the dependency exports it actually uses. A package's own tests, examples, and unrelated executables are not built for an ordinary consumer. Working inside that package's own project retains normal target selection. Static, shared, executable, and interface targets can form a graph; public and private relationships determine what propagates to consumers. A package requirement without a target use does not implicitly link every export into every target.

The SDK advertises versioned component usage metadata to the native planner. This resolves include paths, compile definitions, link inputs, and transitive requirements from the installed SDK that matches the CLI. A standalone source has an automatic SDK availability plan, while explicit native target requirements keep their declared public/private boundary. The [manifest reference](/docs/toolchain/manifests/vix-toml/) describes those declarations.

## Incrementality and artifact integrity

The Engine records compiler-generated dependencies rather than deriving the graph from handwritten `#include` scanning. It validates source and header changes, compiler and SDK identities, cache entries, and artifacts before reuse. A warm build can report `Up to date`; an already-built Run can execute without Toolchain chatter. Changing source, transitive headers, compiler mode, or relevant SDK inputs requires a suitable rebuild. Parallel work remains subject to concurrent mutation and safe publication checks.

For a standalone source, Run may keep an internal artifact, whereas Build publishes a verified executable at the requested destination. A failed or cancelled compilation does not destroy an older valid executable. Shared-library consumers can need SDK runtime libraries beside the executable or on a configured loader path. A built binary needs neither the Vix.cpp CLI nor a compiler merely to start, but still depends on its legitimate C++ and system runtimes.

## CMake compatibility

An external CMake project remains an external project and uses the CMake adapter. A native Vix.cpp project whose resolved dependency graph explicitly requires an external CMake-config target selects the temporary CMake compatibility route before compilation. This requirement is found from verified package metadata; CMake is not a silent fallback after an Engine failure and is not invoked just because a native project uses the SDK or native Git packages. `-m, --cmake` forwards configuration tokens only to a supported CMake route.

The initial released host archive is Linux x86-64 GNU. Other source and SDK CI configurations have their own qualification evidence, but that does not advertise a host archive for every platform. Cross-compilation requires the chosen target SDK plus a compatible external target compiler, ABI, and runtime environment.
