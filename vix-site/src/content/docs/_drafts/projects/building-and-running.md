# Building and running

A C++ build involves more than a compiler accepting source syntax. Headers expose declarations, object files hold compiled definitions, the linker resolves dependencies and the host runs the resulting binary or component under its actual permissions. Vix coordinates these stages through `vix build` and `vix run`, but it does not eliminate their distinctions. For example, a Network header can compile successfully while linking fails because the required compiled Domain implementation was not selected. That error belongs to build configuration, not to the runtime `Completion<T>` produced by a successful network operation.

## Build the current project

Run `vix build` from the selected project context and inspect the reported target and toolchain. Compiler diagnostics identify source-level issues, including unsupported C++ constructs and missing headers; linker diagnostics identify unresolved symbols or incompatible linked artifacts. Reproducing a bug requires the target compiler, build mode, dependency versions and platform profile, not only the source line that surfaced the failure. The build may be delegated to CMake for existing CMake projects, so its generator and configuration also form part of the reproducible environment.

```bash title="Terminal — build and execute"
vix build
vix run
```

A standalone C++ source can be invoked through `vix run source.cpp` where that mode is supported. A Domain example may need a configured project target and correct library linkage, so the documentation should present the exact build setup observed by qualification rather than copying a source-only command onto every example. No compiler output is shown here because it varies with the project; successful execution must be recorded from a real run.

## Development feedback

`vix dev` belongs to the development workflow and should be treated as an interactive build/run mode according to the installed version's actual help. It is not an excuse to ignore a failed compilation or hide stderr behind a reassuring progress spinner. Retain complete compiler and linker diagnostics in failure reports, including the command that produced them, because their meanings differ from runtime failures. Use focused tests after a change, then run the project-level suite before publishing a release.

## Distinguishing build and runtime failures

A *compiler error* means the translation unit failed to compile. A *linker error* means the compiled objects could not be combined into the intended executable or library. A *nonzero process exit status* means some executable ran and reported an application-level status. A *Vix operational error* is a value returned through `Result<T>` or `Completion<T>` while the program may still exit normally. A *crash* is an abnormal termination, not a synonym for any of those cases; never document one without actual captured evidence and an isolated, safe reproduction.

## Target-specific build requirements

Linux, macOS and Windows use native compilers, linkers and provider implementations. Android is a native C++ integration target managed with the NDK, not an APK packaging command; WASI Preview 2 uses a compatible `wasm32-wasip2` toolchain and host. Cross-compilation proves an artifact was built for a target, not that it executed successfully there. See [Native](/docs/portability/native), [Android](/docs/portability/android) and [WebAssembly](/docs/portability/webassembly) for testing and permission boundaries.
