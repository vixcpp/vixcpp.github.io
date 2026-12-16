# Build state has an owner

A source tree contains authoritative inputs: source files, `vix.toml` or `CMakeLists.txt`, and any lockfile chosen by the project. A build also creates derived objects, dependency files, backend caches, compile databases and executables. Those outputs can be regenerated, but only if the Toolchain knows which ones it owns. The distinction determines whether cleaning a build is safe.

A directory named `build/` is not automatically Vix-owned. A developer or another tool may have created it. A clean command that removes it based only on its name risks deleting unrelated work. Vix-owned state needs an explicit location or marker, and cleaning must remain scoped to the selected context. Package materialization, a global content store and the project's lockfile have different lifetimes from disposable object files.

## Why contexts cannot casually share a cache

An object file is valid for a particular combination of inputs. Build mode, compiler, target ABI, SDK, instrumentation and relevant configuration can change its contents or binary compatibility. Two builds that share mutable backend state without distinguishing these dimensions can reuse stale artifacts or race while configuring. Conversely, including the target name in every context key can duplicate work when several targets belong to one compatible graph.

```text
Project inputs ──→ selected build context ──→ objects and artifacts
                         │
                         └── configuration and toolchain identity
```

A human-readable context description helps diagnose why two builds do or do not share work. The exact cache key and directory spelling are implementation details, but the correctness requirement is not: an incremental result must be based on compatible inputs. A failed configuration must not make stale output appear current.

Native projects and external CMake projects differ in their backend structures, but neither requires adopting arbitrary user-owned build directories. A standalone `vix file.cpp` invocation has no necessary project root, so its cache needs a different ownership rule. The [native engine article](/engineering/evolution/native-build-engine/) describes how planning changed; the current [build command](/docs/toolchain/commands/build/) defines user-visible behavior.

The [native state implementation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildState.cpp) is a useful concrete example of context selection and reset. It should not be read as a promise that every future backend uses the same on-disk layout.
