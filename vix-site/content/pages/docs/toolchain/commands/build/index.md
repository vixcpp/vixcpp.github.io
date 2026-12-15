# `vix build`

`vix build [target|source.cpp] [options]` compiles a selected native project target or one standalone source file. In a native project, the selected root target determines which dependency targets are built; packages' unrelated examples and tests are not selected. On Linux x86-64, ordinary native projects use the Engine without requiring CMake or Ninja. The other published hosts currently use the CMake compatibility backend for native manifests and need its external CMake and Ninja prerequisites. External CMake projects and native graphs explicitly requiring external CMake-config targets use the compatibility route.

For one source file, `vix build main.cpp` publishes `./main` on Unix-like systems; `-o app` or `--out app` selects a different destination. The output path is interpreted relative to the invocation directory unless absolute. Vix.cpp protects the source and unrelated existing files from unsafe replacement. A failed or cancelled build preserves a previous valid executable. A project build uses its target artifact location rather than the standalone `./main` contract.

```sh
vix build
vix build app -r -j 8
vix build main.cpp -r -o bin/app
```

## Options and effects

`-d, --dir <path>` selects the project directory; `-j, --jobs <n>` sets parallel jobs; `--clean` removes Vix.cpp build state before rebuilding; `-r, --release` selects Release settings; `-p, --platform <triple>` selects a supported target platform. A platform target SDK does not supply the external compiler or linker for that target. `-o, --out <path>` applies to standalone source output. `--verbose` exposes more build evidence, and `-q, --quiet` reduces ordinary output without hiding failures.

The advanced `-c, --compiler <args...>` and `-l, --linker <args...>` groups forward exact tokens for a standalone source. Groups end at another group or Vix.cpp option; use `-c=<arg>` or `-l=<arg>` when an argument would otherwise collide. `-m, --cmake <args...>` forwards configuration arguments only on the external CMake compatibility route. Argument tokens are passed without shell evaluation.

Build diagnostics are off by default. `--san`, `--asan`, `--ubsan`, and `--tsan` explicitly select supported instrumentation; the selected compiler and platform must provide it. A compiler warning does not make a successful build fail unless the compiler itself promotes it, for example through `-Werror`. Vix.cpp reports actual compilation and linking activity, preserving compiler diagnostics and their source locations.

For a generated project containing only target `sample`, the released 3.0.0 Linux CLI rejected an unrelated target with status 2 and this actual diagnostic:

```text
error[B0000]: Native build failed
  = note: native target dependency is missing: missing
```

## Command help

`vix build --help` and `vix help build` print the released usage, including option grouping and platform notes. Shared verbosity and forwarding rules are in the [CLI invocation reference](/docs/toolchain/commands/global/).

## Source at the documented revision

[src/commands/BuildCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp).
