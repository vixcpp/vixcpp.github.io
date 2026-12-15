# `vix new`

`vix new <path>` creates a minimal native Vix C++20 executable project in a new or empty directory. The required path identifies the destination; its basename supplies the project and target name. The command writes a manifest and one source file. It does not build, execute, resolve packages, or initialize Git. Use [`vix init`](/docs/toolchain/commands/init/) to adopt an existing directory without creating starter source.

The audited CLI source is revision `076a8be52e91219d7ed5425770acf73f28750440`, Vix `3.0.0-dev`. Local examples used the separately installed `vix 3.0.0-dev.127227c` on Linux x86-64.

## Command help and arguments

`vix help new` and `vix new --help` print:

```text
Usage:
  vix new <path>

Create a minimal native C++ project at the given path.

Arguments:
  <path>  New or empty destination directory

Examples:
  vix new hello
  vix new projects/hello
```

There is one required positional path and no command-specific options. A relative path resolves from the shell's current directory; an absolute path is also accepted. Missing or extra operands return status 2. Shared [global CLI options](/docs/toolchain/commands/global/) are separate from this command's syntax.

## Create a project

In an isolated empty directory, the installed CLI produced:

```console
$ vix new hello
Created native C++ project hello
Next: open the project directory and run vix run
```

The generated paths were:

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

**hello/vix.toml — complete generated file**

```toml
format = 1

[project]
cxx-standard = 'c++20'
name = 'hello'

[[targets]]
kind = 'executable'
name = 'hello'
sources = [ 'src/main.cpp' ]
```

**hello/src/main.cpp — complete generated file**

```cpp
#include <vix/Print.hpp>

int main()
{
  vix::print("Hello, world!");
  return 0;
}
```

The generated source is reproduced exactly, including its two-space indentation and unconditional return. The manifest's `format = 1` selects the supported native schema; `[project]` names the project and chooses C++20; `[[targets]]` declares a runnable executable built from the generated source. It does not declare package dependencies, external libraries, or tests.

In the same fixture, these commands completed successfully. Quiet mode was used to keep transient compiler timings out of the transcript:

```console
$ cd hello
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, world!
```

The native build engine produced the target using the installed C++ compiler, linker, and Vix SDK. It did not need CMake, Ninja, Git, or network access for this project. `vix build` constructs an artifact; `vix run` constructs when needed and executes it. See their respective pages for artifact and cache details.

## Destination rules

The destination may be absent or an existing empty directory. Missing parents may be created. A populated directory is not merged or overwritten. The generator validates the destination basename as a native executable target name: letters, digits, underscore, dot, plus, and hyphen are accepted subject to native target restrictions. The reserved names `all`, `clean`, `help`, and `install` are rejected. The path is traversed through native directory handles without following symlinked components. A linked directory, a non-directory path component, or an unsafe name causes failure.

The creation path writes files exclusively. It attempts to clean up its own newly created entries if creation fails, while preserving pre-existing files. Filesystem races, permission errors, or storage failures can still leave effects that require inspection; the command is not a general filesystem transaction. Review the reported destination after a failure before retrying.

Reusing the populated `hello` directory returned 1 and preserved its content:

```console
$ vix new hello
error[R0000]: Cannot create project: Destination is not empty
```

The command's general [`error[R0000]`](/docs/diagnostics/R0000/) wrapper carries the specific destination reason. An invalid basename also returned 1:

```console
$ vix new 'bad name'
error[R0000]: Cannot create project: Destination basename cannot be used as a native executable target name
```

Neither case silently chooses another project name. To use a different name, choose a different destination basename. The command does not infer an existing directory layout or convert a CMake project.

## Generated files and further configuration

`vix.toml` is the authored build configuration. `src/main.cpp` is ordinary source that may be edited or replaced. The build engine creates its own state and artifacts when `vix build` or `vix run` is invoked; those are not starter files from `vix new`. Add targets, sources, includes, dependencies, and test registrations using the fields actually supported by the [manifest reference](/docs/toolchain/manifests/vix-toml/). Project creation succeeds without a C++ compiler or SDK because compilation is a later operation; the follow-up build requires them.

## Exit status and limitations

The observed successful creation returned 0; invalid invocation returned 2; destination or filesystem creation failure returned 1. Global quiet mode suppresses ordinary progress, not errors. The audited command has no template selector, project-kind option, force/overwrite option, or CMake mode. `vix new` cannot guarantee that another process will not modify the created files after it returns.

## Source code

- [NewCommand.cpp — public invocation and destination naming](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/NewCommand.cpp)
- [NewGenerator.cpp — generated manifest and starter source](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/NewGenerator.cpp)
- [Creation.cpp — guarded directory traversal, writes, and cleanup](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/new/Creation.cpp)

## Related documentation

- [`vix init`](/docs/toolchain/commands/init/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Global CLI options](/docs/toolchain/commands/global/)
- [Standard input and output](/docs/standard/input-output/)
