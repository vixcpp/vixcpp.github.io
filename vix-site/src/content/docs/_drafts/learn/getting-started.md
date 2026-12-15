# Getting started with Vix

Vix provides an integrated developer toolchain while preserving ordinary C++ compilation and linking. You can work in a newly created Vix project, adopt Vix from an existing CMake project or start with a small source file, provided the required libraries are configured. The first step is to distinguish the **Vix 3** installation from historical Vix2 distributions: the generations are incompatible, and commands or SDK layouts from the older framework are not documentation for the new platform. Obtain a Vix 3 release from the [official release page](https://github.com/vixcpp/vix/releases) and follow the installation notes attached to that release for your target system.

## Verify the toolchain

A successful environment has a C++20-capable compiler and a `vix` executable belonging to the new generation. The CLI is responsible for coordinating its own project and build behavior; it does not make every external C++ dependency magically available. Run the commands below in a terminal and inspect the installed CLI's help rather than relying on examples from older tutorials. Actual output varies with the installed release and compiler, so this chapter does not present an invented version banner.

```bash title="Terminal — inspect installed Vix"
vix --version
vix help
```

If either command fails because `vix` cannot be found, first check that the installation directory is on `PATH`. If the help text shows former application modules or Vix2-only commands, you have an incompatible toolchain and should replace that installation before continuing. A compiler reported by your shell is not necessarily the compiler selected by an existing CMake project; see [Build and run](/docs/projects/building-and-running) for that distinction.

## Create a project

Use the Vix 3 project command to create an initial workspace, and inspect its generated files before adding dependencies. Projects give the toolchain a durable place to record targets and package resolution, while the familiar source-level programming model remains C++20. In particular, dependency operations and native linking are project concerns rather than intrinsic properties of a lone `#include` line.

```bash title="Terminal — create a Vix project"
vix new hello
cd hello
vix build
vix run
```

These are Vix 3 command forms recorded by the platform; run them with the actual release before treating an output transcript as a regression-tested example. If the build fails, retain the compiler and linker diagnostics rather than replacing them with a generic “installation failed” message. The [first program](/docs/learn/first-program) gives a deterministic source example, and [Projects](/docs/projects) explains how to reproduce a build from a fresh checkout.

## Select an execution environment

Native Linux, macOS and Windows programs can use applicable operating-system capabilities, subject to permission and implementation support. Android is a native-library integration target, not an alternative desktop CLI environment; WASI Preview 2 is a capability-limited runtime target, not unrestricted browser WebAssembly. Make this decision early because native process creation, socket access and thread-based execution may be unavailable or implemented differently. Read [Portability](/docs/portability) before promising the same behavior on every platform.
