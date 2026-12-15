# `vix dev`

`vix dev [target] [options] [-- program-args...]` builds and runs a native project executable, then watches relevant project files. A change stops the child, rebuilds, and starts a new process if construction succeeds. This is process restart, not in-process hot reload. Use [`vix run`](/docs/toolchain/commands/run/) for one execution and [`vix build`](/docs/toolchain/commands/build/) to construct without executing.

The audited CLI source is revision `076a8be52e91219d7ed5425770acf73f28750440`, Vix `3.0.0-dev`. Local sessions used the separately installed `vix 3.0.0-dev.127227c` on Linux x86-64.

## Command help

`vix help dev` and `vix dev --help` print:

```text
Usage:
  vix dev [target] [options] [-- program-args...]

For native Vix projects, build and restart a target as project files change.
External CMake projects currently run once; automatic watching is not available.

Options:
  -d, --dir <path>          Project directory
  -r, --release             Build with release settings
  --cwd <path>              Runtime working directory
  --env <K=V>               Override a runtime variable (shell variables are inherited)
  --verbose                 Show additional output
  -q, --quiet               Reduce command output

  -h, --help                Show this help

Advanced:
  -m, --cmake <args...>    Configure arguments for external CMake projects
  Groups end at another group or Vix option; -- starts program arguments.

Diagnostics:
  Recommended diagnostics are enabled by default when Vix controls compilation.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics

Examples:
  vix dev
  vix dev app
  vix dev app -- --port 8080
```

The audited source's help adds a Windows sanitizer restriction line that is absent from the installed CLI's help. The local examples do not validate Windows behavior.

## A native development session

The native engine needs a C++ compiler, linker, and installed Vix SDK. It does not require CMake or Ninja for this project.

**vix.toml**

```toml
format = 1
[project]
name = "dev-guide"

[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("First") ? 0 : 1;
}
```

The bounded session started with this source. After the first output, `First` was changed to `Second`. Next the failing edit below was saved, then corrected to print `Recovered`. SIGINT ended the session with status 0. The stdout and stderr streams were captured separately.

**Application stdout**

```console
$ vix dev app --diagnostics=off
First
Second
Recovered
```

**Toolchain stderr**

```text
Compiling app...
Compiling app 0.77s
Linking app 0.08s
Compiling app...
Compiling app 0.79s
Linking app 0.07s
Compiling app 0.01s
error[R0000]: native dev build failed: native Engine task graph failed; compile:app:0 exited 1: main.cpp:1:10: fatal error: absent.hpp: No such file or directory
                  1 | #include "absent.hpp"
                    |          ^~~~~~~~~~~~
              compilation terminated.

Compiling app...
Compiling app 0.76s
Linking app 0.08s
```

**Failing edit**

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

The line number matches this edit. The general [`error[R0000]`](/docs/diagnostics/R0000/) wrapper carries the compiler evidence. After failure, Vix waits for another change and does not run an old artifact as though construction succeeded. Timings and compiler wording vary by machine.

## Watched paths and process lifecycle

The native watcher recursively observes the project root. Relevant paths include `vix.toml`, `vix.lock`, C/C++ source and header extensions, `.ipp`, and `.inl`. Creation, modification, removal, and renaming can trigger another build. `.vix`, version-control directories, `node_modules`, and `.cache` are ignored. Nearby filesystem events are batched. Changes outside the root, including some dependency changes, are not guaranteed to trigger a cycle.

Each cycle uses the native build planner and may reuse artifacts. A child that exits normally leaves Vix waiting. A failing child is reported and also leaves Vix waiting. The child controls its own graceful cleanup when stopped. The native watch implementation is unavailable on Windows in the audited source; the session above establishes behavior on Linux only.

`vix dev main.cpp` is rejected: this public command accepts a project target, not a standalone file. Use [direct source execution](/docs/toolchain/commands/run/) for one-file programs. Select a named executable if a project has multiple runnable targets. A project without a runnable target cannot start a child.

## Arguments, environment, and streams

`--` ends Vix option parsing. For example, `vix dev app -- first "two words"` passes two arguments at each restart; the shell handles quoting first. `--dir` selects project discovery, while `--cwd` selects the child's working directory. `--env K=V` overrides an inherited child variable and may be repeated. These overrides do not configure the compiler. The child uses the standard streams described in [`vix run`](/docs/toolchain/commands/run/); quiet mode does not turn child output into Toolchain progress.

## Public options

| Option | Effect |
|---|---|
| [`-d, --dir <path>`](#project-directory) | Select the project. |
| [`-r, --release`](#release-construction) | Select release construction. |
| [`--cwd <path>`](#runtime-working-directory) | Set the child directory. |
| [`--env <K=V>`](#environment-overrides) | Set a child variable. |
| [`--verbose`, `-q, --quiet`](#output-controls) | Control Vix output. |
| [`-h, --help`](#command-help) | Print help. |
| [`-m, --cmake <args...>`](#external-cmake-projects) | Pass external CMake configuration arguments. |
| [`--san, --asan, --ubsan, --tsan`](#diagnostic-instrumentation) | Select sanitizer instrumentation. |
| [`--diagnostics=off`](#diagnostic-instrumentation) | Disable automatic diagnostics. |

### Project directory

`-d path` and `--dir path` choose where project discovery begins. A missing value is an argument error. A directory with both `vix.toml` and `CMakeLists.txt` has ambiguous project authority. The option does not change the shell directory.

### Release construction

`-r` and `--release` select release construction rather than the development default. The setting affects the build configuration and artifact selection, not forwarded application arguments. See [build configurations](/docs/toolchain/commands/build/).

### Runtime working directory

`--cwd path` selects an existing directory for the child. An invalid directory prevents launch. It is distinct from `--dir` and from the build-state directory.

### Environment overrides

`--env K=V` needs a nonempty key. An empty value is allowed, and later assignments to one key take precedence for the child. Other shell variables are inherited.

### Output controls

`--verbose` shows additional construction detail. `--quiet` or `-q` reduces Vix progress. They cannot be combined. Application stdout and stderr remain application streams.

### Diagnostic instrumentation

Recommended diagnostics are selected by default when Vix controls compilation. `--san` combines AddressSanitizer and UndefinedBehaviorSanitizer; `--asan`, `--ubsan`, and `--tsan` request individual modes. `--diagnostics=off` disables automatic selection. Explicit requests conflict. Automatic sanitizers are off on Windows; explicit modes require a compatible GCC or Clang toolchain. Instrumentation alone does not establish a runtime defect. See [runtime diagnostics](/docs/toolchain/commands/run/).

### External CMake projects

`vix dev` uses an external CMake compatibility path once, then exits when the program finishes; it does not provide the continuing native watcher. `-m` or `--cmake` passes configuration arguments to CMake. CMake, a generator, a compiler, and the project's dependencies are required on that route. In a local minimal CMake project, `vix dev app --quiet` printed `External project` and exited 0. It also printed compatibility messages about `build-dev/` and stopping; those do not establish continuous watching. Native compiler and linker configuration belongs in [`vix.toml`](/docs/toolchain/manifests/vix-toml/).

The external project tested for that observation contained:

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(external_example LANGUAGES CXX)
enable_testing()
add_executable(app main.cpp)
add_test(NAME simple COMMAND app)
```

**main.cpp**

```cpp
#include <cstdio>

int main()
{
    std::puts("External project");
    return 0;
}
```

This external CMake source uses the C++ library because the CMake project does not declare a Vix SDK dependency. Captured stdout from its one-shot `dev` execution was:

```console
$ vix dev app --quiet
External project
Configuring project for watch mode (build-dev/).
Finished rebuilding
Dev server stopped cleanly (lifetime ~300ms).
```

## Failures and limits

For a native project with Registry dependencies, each construction attempt still has to prepare its locked package content. If authenticated Registry metadata revokes a locked release, a development session cannot start a new executable from that build; correcting source code alone does not clear the package failure. Resolve an eligible version with [`vix update`](/docs/toolchain/commands/update/) and see the [Registry lifecycle policy](/docs/toolchain/registry/). A cached package or lockfile does not override a revocation already known to the client.

Invalid arguments, project or target errors, failed construction, and child failure have different causes. The native loop waits for another relevant edit after build or runtime failure. It cannot promise a coherent multi-file snapshot during an editor save or force graceful child cleanup. SIGINT and SIGTERM stop the audited POSIX watch path. Watch handles, build state, and child processes consume resources.

## Source code

- [DevCommand.cpp — command interface](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/DevCommand.cpp)
- [RunCommand.cpp — native watcher, options, and child execution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RunCommand.cpp)
- [NativeDevelopmentRuntime.cpp — native construction](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Related documentation

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix test`](/docs/toolchain/commands/test/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Standard input and output](/docs/standard/input-output/)
