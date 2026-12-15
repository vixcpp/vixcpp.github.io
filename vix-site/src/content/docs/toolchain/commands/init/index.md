# `vix init`

`vix init` writes a minimal native `vix.toml` in the current directory. It adopts that directory as a project without moving, editing, or guessing the purpose of existing files. Unlike [`vix new`](/docs/toolchain/commands/new/), it does not create starter source or infer an executable target. Declare actual targets after initialization.

The audited CLI source is revision `076a8be52e91219d7ed5425770acf73f28750440`, Vix `3.0.0-dev`. Local examples used the separately installed `vix 3.0.0-dev.127227c` on Linux x86-64.

## Command help

`vix help init` and `vix init --help` print:

```text
Usage:
  vix init

Adopt the current directory without moving or guessing files.
```

There are no command-specific positional arguments or options other than `-h` and `--help`. Change into the intended directory before invoking it. Shared [global CLI options](/docs/toolchain/commands/global/) are distinct from this command interface.

## Adopt an existing source directory

The isolated directory used for this example was named `existing`. Before initialization it contained:

```text
existing/
└── main.cpp
```

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, Vix!") ? 0 : 1;
}
```

From inside that directory, the command returned 0:

```console
$ vix init
Initialized native project: vix.toml
```

The resulting tree contained the original source and a new manifest:

```text
existing/
├── main.cpp
└── vix.toml
```

**vix.toml — complete generated file**

```toml
format = 1
targets = []

[project]
cxx-standard = 'c++20'
name = 'existing'
```

The project name is the current directory basename. C++20 is selected. The empty target array is deliberate: Vix does not assume that any existing file is an executable entry point. The original `main.cpp` was not changed. Running `vix build` at this stage returned status 2:

```console
$ vix build
error[B0000]: Native build failed
  = note: native project has no buildable targets
```

[`error[B0000]`](/docs/diagnostics/B0000/) reports the build failure, not an initialization failure. To construct the existing file, replace `targets = []` with a target declaration. Keeping both forms would redefine the TOML key and fail parsing.

**vix.toml — edited complete file**

```toml
format = 1

[project]
cxx-standard = 'c++20'
name = 'existing'

[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

The installed CLI then built and ran the target. Quiet mode keeps transient compiler timings out of the transcript:

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

The target's `sources` path is relative to the project root. Nothing in `vix init` scans for `main()`, include directories, tests, dependencies, or target relationships. Add those declarations according to the [`vix.toml` reference](/docs/toolchain/manifests/vix-toml/) before relying on the native build.

## Existing content and project authority

An empty directory receives the same manifest shape with its own basename as the project name. Existing source and other files remain in place. An existing `vix.toml` is never replaced; repeated initialization returns an error. A `CMakeLists.txt` also blocks initialization because adding `vix.toml` would create ambiguous project authority. `vix init` does not migrate or translate an external CMake project. To work with one, use the [external CMake integration](/docs/toolchain/commands/build/) without adding a competing manifest.

A repeated invocation in the example returned status 1:

```console
$ vix init
error[M0000]: Cannot initialize project: This directory already contains vix.toml
```

The project manifest conflict is reported as [`error[M0000]`](/docs/diagnostics/M0000/). In a separate directory containing `CMakeLists.txt`, the observed result was:

```console
$ vix init
error[M0000]: Cannot initialize project: CMake project authority already exists; initialization would be ambiguous
```

An extra path operand is an argument failure, with status 2 and [`error[A0000]`](/docs/diagnostics/A0000/):

```console
$ vix init somewhere
error[A0000]: vix init takes no arguments; it adopts the current directory without rearranging files.
```

## Filesystem behavior and failure effects

The command opens the current directory through the guarded creation path, checks for conflicting authority files, and writes `vix.toml` exclusively. It does not follow a linked project directory. The generator attempts to remove its own newly created file if a later step fails and leaves unrelated files intact. Concurrent changes, storage errors, or permission failures can still require inspection; success is not a general filesystem transaction. The command does not need Git, CMake, Ninja, a network connection, or a C++ compiler merely to create the manifest. Building the resulting project needs a compiler, linker, and SDK.

## Exit status and limits

The observed successful initialization returned 0. A manifest/authority or filesystem failure returned 1; invalid arguments returned 2. The command has no source discovery option, target inference mode, template selector, overwrite flag, or positional destination path. The generated empty target list makes an existing source visible to the author, but it does not make it buildable until the manifest is edited.

## Source code

- [InitCommand.cpp — public invocation and diagnostics](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/InitCommand.cpp)
- [NewGenerator.cpp — generated empty-target manifest](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/NewGenerator.cpp)
- [Creation.cpp — guarded directory access, exclusive writes, and cleanup](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/Creation.cpp)

## Related documentation

- [`vix new`](/docs/toolchain/commands/new/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Standard input and output](/docs/standard/input-output/)
