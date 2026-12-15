# Native — Linux, macOS and Windows

Native Vix programs use the operating system's facilities through platform-specific implementations while retaining a common public programming model. A Files operation may require very different system calls on Windows and POSIX systems, yet it still produces `Result<T>` and uses public path and policy types. Likewise a Network provider may rely on different event mechanisms, but a caller works with endpoints, connections, operations and terminal completions. The library does not claim that error timing, native handle representation, permissions or the exact order of scheduling events will be identical.

## Toolchain and build contracts

Vix remains C++20 and relies on native compilers and linkers appropriate to the target environment. GCC, Clang and MSVC builds can differ in standard library implementations, native path handling, compiler diagnostics and linker integration; the exact supported combinations must be taken from release validation rather than inferred from a single Linux compile. Existing CMake projects can integrate Vix without adopting a new source language, but each Domain still has linkable implementation code that cannot be supplied by including a header alone. For repeatable builds, document the resolved dependency graph and toolchain configuration alongside the source.

## Operating-system boundaries

Filesystem permissions, process spawning, TCP binding and worker-thread creation are sensitive to host policy. A test that binds to `127.0.0.1` should avoid assuming that a global port is free, and a process example that runs `git` should not assert a particular installation path or version string. Explicit cleanup operations matter because closing native resources can fail even after earlier operations succeeded. Application code should keep the Standard's error and ownership rules while accepting that some native results must be interpreted in their OS-specific context.

## Testing what is actually portable

Classify evidence by what was performed: compile-only validation, linked executable creation, local runtime tests or deployment/device execution. Do not claim that a Windows runner test passed based on a macOS CI job, and do not claim Android device behavior from an NDK cross-compile. Validate the normal success path, important failure identities, resource lifecycle, cancellation races and shutdown behavior for each supported configuration. The public [Reference](/docs/reference) states interface contracts, while [Portability](/docs/portability) records the environmental obligations.
