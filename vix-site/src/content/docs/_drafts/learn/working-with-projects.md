# Working with Vix projects

A source file expresses one compilation unit; a project explains how compilation units, dependencies, targets and tooling fit together. As soon as a program needs a Domain library, platform-specific provider or third-party component, the build must know what to include and link. Vix coordinates this work through its CLI while remaining compatible with normal C++20 toolchains and existing CMake projects. Project structure should therefore clarify inputs and reproducibility rather than require developers to learn a second programming language.

## Start, inspect, build

A new Vix project can be created with `vix new`, while `vix init` addresses initialization in an existing directory according to the installed CLI's contract. After creation, inspect the files written by the tool instead of assuming an old Vix2 layout such as `vix.app` or SDK profiles. Invoke `vix build` for an explicit build and `vix run` when you want to execute a selected target. The CLI reports compiler and linker problems, but a successful invocation still depends on the environment, declared dependencies and available providers.

```bash title="Terminal — normal development cycle"
vix new utility
cd utility
vix build
vix run
vix test
```

These commands show the documented workflow, not a captured run. Concrete output, artifact paths and test names must be obtained from the installed release rather than fabricated in a tutorial. A project's recorded dependency set is intended to support repeatability, but a lockfile does not independently provide a native library missing from the host or prove that a runtime capability is granted. Read [Dependencies](/docs/projects/dependencies) for the separation between package resolution and system requirements.

## Develop incrementally

Use `vix dev` when an interactive development workflow suits the project, and keep `vix test` in the normal feedback loop. A small source-only sample may be simple to run, while a complete network server also requires linkable Network components and available sockets. These two cases should not be advertised with the same unsupported build command merely for stylistic consistency. Add dependencies explicitly through the supported package workflow and preserve the resulting project information for CI and collaborators. Consult [Build and run](/docs/projects/building-and-running), [Testing](/docs/projects/testing) and [CLI Reference](/docs/reference/cli) for the current command surface.
