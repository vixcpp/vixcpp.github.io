# Creating projects

Starting a project establishes its identity and build context, rather than merely generating a directory with `main.cpp`. A serious C++ project eventually needs to record what it builds, which dependencies its targets use and which tools turn source into executables or libraries. Vix coordinates this workflow while preserving C++20 and existing CMake interoperability. The goal is to make common steps predictable without forcing projects into the historical Vix2 application-module structure.

## New project versus existing project

`vix new` is the project-creation entry point and `vix init` is the initialization entry point for a directory already under development. These commands have different responsibilities, so select according to whether the project already exists instead of running both indiscriminately. After initialization inspect the generated manifest, source files and build settings; the actual output layout is owned by the version of Vix 3 you installed. Do not edit undocumented internal build-state files as though they were stable manifest fields.

```bash title="Terminal — create a project"
vix new hello
cd hello
vix help
vix build
```

```bash title="Terminal — initialize an existing directory"
mkdir existing-project
cd existing-project
vix init
```

These commands are the documented CLI workflow, not a claim of captured output in this isolated documentation work area. A real verification must record the exact release, generated files, exit status and compiler selected; differences between two Vix CLI versions should be investigated rather than masked by a screenshot from an older generation. If a command declines to initialize a nonempty directory or requires additional flags, treat the current `vix help` contract as authoritative and update this page accordingly.

## Source files, targets and build expectations

A source file can be executed directly with `vix run <file.cpp>` when the installed CLI and active project permit that mode. Domain-dependent sources additionally need the corresponding compiled libraries and platform implementations, so the success of `#include <vix/network/Provider.hpp>` alone cannot prove an executable will link. Targets should express the intended application or library boundaries, while compiler and linker configuration capture the actual native toolchain. Existing CMake projects should preserve their supported CMake integration instead of replacing it with a fictitious Vix-only build language.

## Project boundaries and maintainability

Separate portable application logic from host-specific deployment policy. A library that processes values using Standard contracts can often be compiled on many targets, while a process orchestration executable necessarily depends on native child creation. Record which capability each target needs and design test coverage around those boundaries. Continue with [Building and running](/docs/projects/building-and-running), [Dependencies](/docs/projects/dependencies) and [Portability](/docs/portability) before distributing a project to other developers.
