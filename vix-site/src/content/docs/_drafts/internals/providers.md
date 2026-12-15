# Providers and platform adaptation

A provider binds a public Domain contract to the facilities an execution environment actually offers. This is different from a package manager downloading a library: a package can supply code, but it cannot grant a WASI host permission to open a socket or make a native process API appear where no process-creation capability exists. Vix keeps those boundaries explicit so that applications can reason about availability, progress and failure. The same `Error` and `Completion` types can be used across implementations while operation timing and host restrictions remain real differences.

## Files implementation boundary

Files uses native and WASI-specific implementation paths behind its public operations. Path construction, bounded reads and write options preserve a common caller contract, but native path handling and sandboxed host access differ. On WASI Preview 2, access to files depends on preopened directories and granted permissions; no library can claim arbitrary host access by changing a relative path into an absolute one. Metadata and directory iteration are still snapshots of mutable environment state, and a successful observation does not guarantee that later operations will succeed.

## Process implementation boundary

Process uses operating-system execution facilities on admitted native targets and an explicitly unsupported implementation on `wasm32-wasip2`. The public `Executable`, `ProcessSpec` and `Process` types do not imply that a WASI host can spawn a native child. The distinction is meaningful for portable application design: a command-line automation utility relying on child processes should either select a supporting target or redesign that functionality behind a different host-level interface. Faking success by silently skipping a child would break the application contract.

## Network progress and reactors

Network exposes a `Provider` rather than requiring the caller to know the native reactor. On supported native systems `Provider::create()` can provide background progress, while `Provider::create_cooperative()` advances work through calls to `poll()` and imposes thread-affinity and non-recursion requirements. A connection, listener or operation remains tied to its originating provider and to the lifetime rules of any borrowed buffers. The synchronous `run()` bridge observes one operation where supported, but it is not a replacement for explicit ownership or a scheduler shared by every Domain. A WASI host's socket permission model is a separate prerequisite to useful network work.

## Concurrency workers and shutdown

The Concurrency Domain owns a bounded worker resource and associated notification state. It is native-worker execution on admitted targets, not an implicit thread pool attached to the whole platform; creating it under the current WASI Preview 2 target reports `execution_unavailable`. Admission, pending/running phases, cancellation and terminal completion must be coordinated so that each accepted task publishes once, even when deadlines and shutdown race. Work callbacks can block shutdown if they do not cooperate, and notification registrations impose quiescence obligations that are visible in the public API.

## How to validate provider changes

Provider modifications should be tested against the public contract instead of only checking that the private implementation still compiles. Good tests exercise resource creation, capacity and permission denial, partial I/O, cancellation races, repeated close/shutdown and the rule that terminal completion is published once. Platform evidence should distinguish compile-only, linked executable, emulator, native runner and physical-device execution. No implementation should claim cross-platform equality of system call timing or message text, because neither is part of the portable Standard contract. Continue with [Core](/docs/portability/core), [Native](/docs/portability/native), [Android](/docs/portability/android) and [WASI](/docs/portability/webassembly).
