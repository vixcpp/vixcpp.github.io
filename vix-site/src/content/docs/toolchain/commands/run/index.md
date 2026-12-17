# `vix run` and direct source execution

`vix run` builds a C++ program when necessary, then executes it once. It accepts a project target or one `.cpp` source file. The direct source form, `vix main.cpp`, is the preferred standalone workflow.

```text
vix run [target|source.cpp] [options] [-- program-args...]
vix <source.cpp> [options] [-- program-args...]
```

The commands below were executed on Linux x86-64 with installed `vix 3.0.0-dev.127227c`. The inspected Vix checkout is `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` and its CLI source is `076a8be52e91219d7ed5425770acf73f28750440`. The installed executable identifies a different development revision. Timings, cache keys, and internal paths are observations, not stable output contracts.

| Invocation | Effect |
| --- | --- |
| `vix main.cpp` | Build if needed and execute a source file. |
| `vix run main.cpp` | Explicit form of standalone execution. |
| `vix run` | Discover and execute a project's sole root executable. |
| `vix run app` | Select an executable target and its dependencies. |
| [`vix build main.cpp`](/docs/toolchain/commands/build/) | Build and publish an executable without executing it. |

Native `vix.toml` projects use the Vix build engine on the qualified Linux x86-64 path tested here. A C++ compiler, linker, compatible SDK, and system libraries remain necessary. External CMake projects are a separate integration path.

<!-- version-history:managed-runtime:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="managed-runtime version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>Linux native project and standalone C++ builds using SDK-managed OpenSSL</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>A build could omit .vix-runtime when SDK filenames differed from ELF SONAMEs. The executable could fail to load or use an available system library instead.</td><td>The issue required a managed dynamic dependency; it did not affect every build or static library.</td></tr><tr><td>3.0.1</td><td>Linux ELF native and standalone runtime publication</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The Toolchain reads the verified SDK library SONAME, publishes the matching bytes under that runtime name, and checks SHA-256 identities and runtime receipts, including on cached builds.</td><td>The bundle must travel with the executable when relocated. The correction does not qualify arbitrary system libraries or change non-Linux runtime rules.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/SdkUsage.cpp) · [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/SdkUsage.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:managed-runtime:end -->

## Command help

`vix help run` and `vix run --help` returned identical text. This is the installed CLI's complete help:

```console
$ vix run --help
Usage:
  vix run [target|source.cpp] [options] [-- program-args...]

Build if needed, then execute a C++ program once.

Arguments:
  [target]                  Project target to run
  [source.cpp]              Compile and run one source file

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
  -c, --compiler <args...> Compiler arguments for one source file
  -l, --linker <args...>   Linker arguments for one source file
  Groups end at another group or Vix option; use -c=<arg> for collisions.

Diagnostics:
  Recommended diagnostics are enabled by default in development when Vix controls compilation.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics
Examples:
  vix run
  vix run app -- --port 8080
  vix run src/main.cpp
  PORT=8080 vix src/main.cpp -- --port 8080
```

The help lists public syntax, while [Public options](#public-options) explains which execution path accepts each option.

## Run one source file

Create this file in an otherwise empty directory:

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp
Compiling main...
Compiling main 0.94s
Hello, Vix!
$ vix main.cpp
Hello, Vix!
$ vix run main.cpp
Hello, Vix!
```

All three returned status 0. The first run compiled; the next two reused a cached executable and still executed the program. Compilation progress went to stderr, while the greeting went to stdout. This introductory program does not propagate a failed `vix::print()` call; check its return value when successful output matters. Direct Run did not create `./main`: the source directory still contained only `main.cpp`. Cache artifacts are internal, not distribution files. An explicit source path may name a file in another directory; the default runtime working directory remains the shell's invocation directory.

```console
$ vix build main.cpp
Compiling main...
Compiling main 0.76s
Finished debug build in 0.80s
Output ./main
```

This separate Build invocation published `./main` without executing it.

## Program arguments

Everything after `--` is forwarded to the program, even if it resembles a Vix option. The shell performs quoting and expansion first. [`vix::Arguments`](/docs/standard/arguments/) borrows `main`'s argument storage. Iteration excludes the program name, which `program()` exposes separately; its internal executable path is not a stable source filename.

**main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    for (auto argument : arguments)
    {
        if (!vix::print(argument))
        {
            return 1;
        }
    }
    return 0;
}
```

**Terminal**

```console
$ vix main.cpp -- hello world
Compiling main...
Compiling main 1.35s
hello
world
$ vix main.cpp -- "two words" "" --release
two words

--release
```

The second command passed three arguments in order; the empty string produced an empty line. `--release` was an application argument. Without `--`, a second positional token failed with [error[A0000]](/docs/diagnostics/A0000/) and `Run accepts one target or source file; pass program arguments after --.`.

## Run a native project

Vix discovers the nearest `vix.toml` or `CMakeLists.txt` while walking upward from the selected directory. Both markers at one root make project authority ambiguous. Sources must be listed explicitly in a native manifest.

**Project files**

```text
sample/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "sample"
cxx-standard = "c++20"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Native run") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
Compiling app...
Compiling app 0.81s
Linking app 0.09s
Native run
$ vix run
Native run
$ vix run app
Native run
```

The first invocation built the sole executable; the others reused it. Native Run uses the project root as its default runtime directory. The artifact was under a configuration-specific `.vix/build/<context>/backend/` directory. The context name is internal and must not be hard-coded. Run builds the selected target's dependency closure. [`vix build`](/docs/toolchain/commands/build/) covers its build state in detail.

Native project execution builds through the Vix engine before launching the selected target. Ordinary native projects on the qualified Linux path do not require CMake or Ninja. External CMake projects use a separate compatibility path with their own tool requirements.

### Multiple executables and target selection

With two root executables, Run requires a target name:

**vix.toml**

```toml
format = 1

[project]
name = "multi"

[[targets]]
name = "one"
kind = "executable"
sources = ["one.cpp"]

[[targets]]
name = "two"
kind = "executable"
sources = ["two.cpp"]
```

**one.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("one") ? 0 : 1;
}
```

**two.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("two") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
error[R0000]: Native run failed
  = note: native Run requires one unambiguous root executable target
$ vix run two
Compiling two...
Compiling two 0.81s
Linking two 0.10s
two
```

The unselected run returned 2 and launched nothing; the named run returned 0. A project with only a static library also returned 2 with that note. Naming its library returned [error[R0000]](/docs/diagnostics/R0000/) with `selected native target is not an executable: lib`. Unknown names fail before launch.

### An executable using a project library

`[targets.uses]` connects project targets. This configuration built a static library before linking and running `app`:

**vix.toml**

```toml
format = 1

[project]
name = "dependency"

[[targets]]
name = "values"
kind = "static"
sources = ["src/value.cpp"]
[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["values"]
```

**include/value.hpp**

```cpp
#pragma once

int value();
```

**src/value.cpp**

```cpp
#include "value.hpp"

int value()
{
    return 42;
}
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>
#include "value.hpp"

int main()
{
    return vix::print(value()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix run
Compiling app...
Compiling values...
Linking values...
Compiling app 1.20s
Compiling values 0.04s
Linking values 0.12s
Linking app 0.12s
42
$ vix run
42
```

The observed state included `backend/libvalues.a` and `backend/app`. Editing `include/value.hpp` caused both targets to compile and link again before printing `42`. Changes that do not affect compile or link inputs need not cause a rebuild.

The manifest supports Git and Registry package requirements and `package-uses`. The published Vix 3.0.1 CLI verifies the locked package graph and can pass native package uses to the Linux x86-64 Engine path; an explicitly used `cmake-config` export selects the compatibility backend. Local project-target uses in the examples above were verified against their stated development revision. No network-backed package run was executed for those examples. See [the manifest](/docs/toolchain/manifests/vix-toml/) and [dependency guide](/docs/toolchain/dependencies/).

## Standard streams and shell redirection

The shell interprets `<`, `>`, `>>`, `2>`, and `|` before Vix starts. The child reads stdin and writes stdout and stderr. Vix observes and forwards output; cold-run compilation progress and Toolchain diagnostics can also reach stderr. Redirect streams independently when scripts must separate application data from build messages.

[`vix::input<int>()`](/docs/standard/input-output/) returns `Result<int>`. This program prints one input integer:

**main.cpp**

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input<int>();
    if (!value)
    {
        return 1;
    }
    return vix::print(value.value()) ? 0 : 2;
}
```

**Terminal**

```console
$ printf '42\n' | vix main.cpp
Compiling main...
Compiling main 1.69s
42
$ printf '73\n' > input.txt
$ vix main.cpp < input.txt > output.txt
$ cat output.txt
73
$ printf '84\n' | vix main.cpp
84
```

The first run compiled; later commands reused the artifact. `input.txt` and `output.txt` both contained `73` followed by a newline. An interactive terminal run with `99` typed completed and printed `99`; terminal echo also displayed the typed input. Empty stdin made this program return 1, followed by `program exited with status 1` on stderr.

For the greeting program, `vix main.cpp > output.txt` wrote one line, `vix main.cpp >> output.txt` appended another, and `vix main.cpp | cat` printed the greeting. The shell creates or truncates a `>` destination before Vix executes anything. Do not redirect output to a file the program must still read.

This example writes to both application streams:

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <cstdio>

int main()
{
    if (!vix::print("out"))
    {
        return 1;
    }
    return std::fputs("err\n", stderr) < 0 ? 2 : 0;
}
```

**Terminal**

```console
$ vix main.cpp > out.txt 2> err.txt
$ cat out.txt
out
$ cat err.txt
Compiling main...
Compiling main 1.14s
err
$ vix main.cpp > combined.txt 2>&1
$ cat combined.txt
err
out
```

Both invocations returned 0. The second was cached, so its combined output had no compilation progress. In that merged capture, `err` preceded `out` despite source statement order: C and Vix output buffering affects ordering. The POSIX runner captures and forwards output in chunks and may filter or classify failures; byte-for-byte transparent execution is not established for every terminal mode or diagnostic output. Binary streams and other hosts were not exhaustively qualified here.

## Working directory and environment

The shell's directory selects relative standalone source paths and is a standalone program's default runtime directory. A native project's default runtime directory is its project root. `--dir` selects project discovery; `--cwd` selects an existing child runtime directory. A relative `--cwd` is based on the project root for projects and the invocation directory for standalone sources. Build and cache directories are not default runtime directories.

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <filesystem>

int main()
{
    return vix::print(std::filesystem::current_path().filename().string()) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp
Compiling main...
Compiling main 1.20s
cwd
$ mkdir runtime
$ vix main.cpp --cwd runtime
runtime
```

The source was in a directory named `cwd`. From another directory, invoking its absolute source path printed the invoking directory's name; an absolute `--cwd` pointing to `runtime` printed `runtime`. A nonexistent runtime directory returned 2 with [error[R0000]](/docs/diagnostics/R0000/). Running a project from another directory with `--dir` selected that project; a relative `--cwd runtime` was checked under its project root.

The following native project was launched from its parent directory. It shows project selection, a relative runtime directory, an environment override, and a program argument beginning with `--`:

**project/vix.toml**

```toml
format = 1
[project]
name = "context"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**project/main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>
#include <cstdlib>
#include <filesystem>

int main(int argc, char **argv)
{
    const auto arguments = vix::args(argc, argv);
    const char *value = std::getenv("VIX_RUN_DOC_VALUE");
    return vix::print(std::filesystem::current_path().filename().string(),
                      arguments.empty() ? "none" : arguments[0],
                      value ? value : "unset") ? 0 : 1;
}
```

**Terminal**

```console
$ vix run app --dir project --cwd runtime --env VIX_RUN_DOC_VALUE=child -- --release
Compiling app...
Compiling app 1.19s
Linking app 0.09s
runtime --release child
```

The run returned 0. `--dir` selected the native project; `--cwd runtime` selected its existing `project/runtime` directory; and `--release` after the separator reached the program instead of selecting release construction. The relative `project` path names the selected native project from its parent directory.

The shell environment is inherited. `--env KEY=VALUE` overrides a value for one invocation, accepts an empty value, and applies repeated assignments in order. An absent `=` or empty key fails with [error[A0000]](/docs/diagnostics/A0000/). This example uses a standard C environment facility; no Vix Standard environment accessor was established for this page:

**main.cpp**

```cpp
#include <vix/Print.hpp>
#include <cstdlib>

int main()
{
    const char *value = std::getenv("VIX_RUN_DOC_VALUE");
    return vix::print(value ? value : "unset") ? 0 : 1;
}
```

**Terminal**

```console
$ VIX_RUN_DOC_VALUE=parent vix main.cpp
parent
$ VIX_RUN_DOC_VALUE=parent vix main.cpp --env VIX_RUN_DOC_VALUE=child
child
$ VIX_RUN_DOC_VALUE=parent vix main.cpp --env VIX_RUN_DOC_VALUE=

```

All three returned 0; the last produced an empty output line. Assigning the same key first to `first` then `last` printed `last`. The audited command sets overrides in its own process before compilation and launch. A controlled `--env CXX=<compiler wrapper>` run invoked that wrapper during compilation, so overrides can affect build subprocesses too. They do not modify the parent shell. Avoid putting secrets in shareable command logs.

## Construction, reuse, and release

Standalone Run fingerprints source and relevant headers, compiler and SDK inputs, selected mode, and explicit build arguments. A cache hit skips compilation but still executes the program. Native builds validate their own source, header, command, toolchain, and artifact state. External CMake uses its own build state. These mechanisms differ; an older artifact is not evidence of a successful new construction.

A warm invocation still runs the program without another compilation. Editing a source file or an included header, or changing a forwarded compiler argument, invalidates the tested standalone cache. Native project builds validate their own dependency graph; external CMake projects use CMake's build state. Cache reuse never proves that an old artifact represents a failed new construction.

`-r` and `--release` select release construction. The greeting source compiled again under `--release` (`Compiling main 0.79s`) and printed the same greeting. The native project compiled and linked again (`Compiling app 0.69s`, `Linking app 0.07s`). The inspected Linux planner uses debug information for development and optimization for release. Release has a distinct build context and no automatic development sanitizer unless explicitly requested. These settings do not guarantee a particular speed, binary size, or absence of defects.

## Compiler, linker, and CMake arguments

`-c, --compiler` and `-l, --linker` forward arguments for one standalone source. A group ends at another group, a recognized Vix option, or `--`. Attached forms such as `-c=-DVALUE=8` pass a collision-prone token. Repeated groups preserve order. Native project settings belong in supported `vix.toml` fields; native and external CMake runs reject compiler and linker forwarding with [error[R0000]](/docs/diagnostics/R0000/). `-m, --cmake` applies only to an existing external CMake project.

**main.cpp**

```cpp
#include <vix/Print.hpp>

#ifndef VALUE
#define VALUE 0
#endif

int main()
{
    return vix::print(VALUE) ? 0 : 1;
}
```

**Terminal**

```console
$ vix main.cpp -c -DVALUE=7
Compiling main...
Compiling main 0.95s
7
$ vix main.cpp -c=-DVALUE=8
Compiling main...
Compiling main 1.14s
8
```

`-l=-Wl,--build-id=none` also compiled and ran the greeting source on the tested GNU toolchain. Repeating `-c=-DVALUE=1 -c=-DVALUE=9` printed `9` with a compiler redefinition warning; that follows the selected compiler's argument handling, not a Vix macro-precedence guarantee. `-c --release` failed with [error[A0000]](/docs/diagnostics/A0000/) because the group lacked a value. Everything after `--` is passed to the program.

## External CMake projects

An existing `CMakeLists.txt` is a separate project authority. Vix configures and builds it with CMake and the selected backend, resolves a runnable target, then launches its artifact. `-m, --cmake` forwards ordered configuration arguments. This route requires external CMake tools; ordinary native development on the tested engine path does not.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(sample LANGUAGES CXX)
add_executable(sample main.cpp)
target_compile_features(sample PRIVATE cxx_std_20)
```

**main.cpp**

```cpp
#include <cstdio>

int main()
{
    std::puts("External run");
    return 0;
}
```

**Terminal**

```console
$ vix run
Compiling sample
Linking sample
External run
$ vix run sample
External run
```

The first run built and executed the sole target; the next reused it. The observed executable was under a Vix-owned `.vix/build/<context>/backend/sample`, where `<context>` denotes the configuration-specific directory rather than a literal path. `vix run sample -m=-DDEMO=ON` reconfigured, compiled, linked, and printed `External run`. `vix run sample --asan` failed with status 2 and [error[R0000]](/docs/diagnostics/R0000/): arbitrary external CMake projects must configure their own instrumentation. A directory with both project markers fails authority discovery. See [CMake construction](/docs/toolchain/commands/build/#external-cmake-projects).

## Runtime diagnostics

Development Run selects combined AddressSanitizer and UndefinedBehaviorSanitizer by default for standalone and native projects when Vix controls compilation on the inspected non-Windows path. Release and external CMake default to no Vix-selected instrumentation. `--san`, `--asan`, `--ubsan`, and `--tsan` request one explicit mode; `--diagnostics=off` requests none. Only one request is accepted. Windows defaults to no automatic sanitizer; explicit modes require a compatible GCC or Clang toolchain and runtime.

Instrumentation changes the compiled program. Classification happens after execution and requires evidence. A successful instrumented build does not establish a runtime defect. `vix run` can classify some sanitizer findings when the selected runtime supplies sufficient evidence. The [diagnostic classification guide](/docs/diagnostics/classification/) explains the evidence required for identities such as [null pointer access](/docs/diagnostics/R1001/), [use after free](/docs/diagnostics/R1004/), [signed overflow](/docs/diagnostics/R2001/), and [data race](/docs/diagnostics/R3001/). Other findings can remain raw tool output or a broad process-exit report. A successful instrumented run does not prove that every execution path is free of defects.

## Failures and exit status

### Locked package validation

For a native project, `vix run` must prepare a buildable executable before it can start the program. A locked Registry release revoked in authenticated metadata can stop this preparation even when its package content is cached. The Run path reports [`error[R0000]`](/docs/diagnostics/R0000/) with the underlying package reason; no application process runs in that case. A normal nonzero application exit has a different meaning and must not be interpreted as package revocation.

Online acquisition can learn new Registry lifecycle state. An offline operation cannot learn a revocation it has never received, but existing authenticated local revocation state is still enforced. Resolve a suitable replacement with [`vix update`](/docs/toolchain/commands/update/) and consult the [Registry lifecycle reference](/docs/toolchain/registry/). Direct execution of a standalone source file has no project package lock to validate.

Arguments, discovery, target selection, compilation, linking, launch, and the program itself can fail at different stages. A shell can inspect `$?` immediately after Run. Nonzero application termination is not inherently a Vix implementation error; external build tools and signals do not share one universal status table.

**broken.cpp: intentionally invalid**

```cpp
int main()
{
    return missing;
}
```

**Terminal**

```console
$ vix broken.cpp --diagnostics=off
Compiling broken 0.01s
error[C1002]: ‘missing’ was not declared in this scope
  --> broken.cpp:3:12
  |
3 |     return missing;
  |            ^~~~~~~
  = help: Check the identifier's spelling, declaration, and scope.
```

This returned 1 before launch. The location matches the formatted source. Declare the intended identifier to correct the [error[C1002]](/docs/diagnostics/C1002/) compiler finding. A link failure likewise stops before execution and may leave prior state; check the current status before using an artifact.

**exit.cpp**

```cpp
int main()
{
    return 7;
}
```

**Terminal**

```console
$ vix exit.cpp --diagnostics=off
Compiling exit 0.06s
program exited with status 7
```

Run returned 7; the program produced no stdout. Empty input in the Input example returned 1 with `program exited with status 1`. A missing `.cpp` failed before compilation with [error[R0000]](/docs/diagnostics/R0000/). Invalid options and incompatible diagnostic requests returned 2 with [error[A0000]](/docs/diagnostics/A0000/). Invalid native targets also returned 2, with a project-selection message. The inspected POSIX runner reports observed SIGINT cancellation as 130; an application independently returning 130 is not proof of interruption. Interruption cleanup was source-inspected, not manually induced for this page.

On a cached invocation, the shell exposed the program's status directly:

```console
$ vix exit.cpp --diagnostics=off
program exited with status 7
$ echo $?
7
```

## Output and verbosity

A cold ordinary standalone run printed compile progress to stderr and the greeting to stdout. Warm ordinary and quiet runs printed only the greeting. A warm `--verbose` run reported `script strategy: direct` and `rebuild reason: cache hit` on stderr while retaining program output. Exact cache paths are internal and omitted. `--verbose` and `--quiet` together fail before launch.

The native project's first ordinary run printed compile and link progress to stderr; its warm ordinary, quiet, and verbose runs had no new build work in this experiment. The external CMake adapter printed `Compiling sample` and `Linking sample` on its cold run; a warm quiet run printed only `External run`. Quiet reduces Toolchain messages, not application output or mandatory diagnostics. Compiler, linker, runtime diagnostic, and program output should be identified by phase and stream, not inferred solely from text.

## Public options

| Option | Applies to | Details |
| --- | --- | --- |
| `-d`, `--dir <path>` | Projects | [Directory](#directory-d-dir) |
| `-r`, `--release` | All modes | [Release](#release-r-release) |
| `--cwd <path>` | All modes | [Runtime directory](#runtime-directory-cwd) |
| `--env <KEY=VALUE>` | All modes | [Environment](#environment-env) |
| `--verbose` | All modes | [Verbose](#verbose-verbose) |
| `-q`, `--quiet` | All modes | [Quiet](#quiet-q-quiet) |
| `-h`, `--help` | Command | [Help](#help-h-help) |
| `-m`, `--cmake <args...>` | External CMake | [CMake arguments](#cmake-arguments-m-cmake) |
| `-c`, `--compiler <args...>` | One `.cpp` | [Compiler arguments](#compiler-arguments-c-compiler) |
| `-l`, `--linker <args...>` | One `.cpp` | [Linker arguments](#linker-arguments-l-linker) |
| `--san`, `--asan`, `--ubsan`, `--tsan` | Standalone and native | [Diagnostic modes](#diagnostic-modes) |
| `--diagnostics=off` | Standalone and native; external default is off | [Disable automatic diagnostics](#disable-automatic-diagnostics) |

### Directory: `-d`, `--dir`

`-d path`, `--dir path`, or `--dir=path` selects project discovery, not the child working directory. A run from another directory using `--dir` selected the project locally. Missing values fail with [error[A0000]](/docs/diagnostics/A0000/); no project at the selected location fails with [error[R0000]](/docs/diagnostics/R0000/).

### Release: `-r`, `--release`

Both spellings select release construction before execution and a distinct effective build configuration. They do not affect program arguments after `--`. Automatic development instrumentation is off in release unless an explicit supported mode is requested.

### Runtime directory: `--cwd`

`--cwd path` or `--cwd=path` selects an existing runtime directory, resolved relative to the project root in project mode and the invocation directory in standalone mode. An invalid directory fails before launch with [error[R0000]](/docs/diagnostics/R0000/). It does not change source or manifest discovery.

### Environment: `--env`

`--env KEY=VALUE` or `--env=KEY=VALUE` overrides an inherited value. Empty values work; missing `=` or empty keys fail. Repeated assignments are applied in order. Because the implementation sets these before construction, a compiler subprocess can also observe them.

### Verbose: `--verbose`

Adds build and cache details when available, retaining program output. It cannot be combined with quiet. Logs can contain tool paths or environment-derived information; review them before sharing. A warm native run may have no additional activity to report.

### Quiet: `-q`, `--quiet`

Reduces Toolchain chatter without suppressing program output or mandatory diagnostics. It cannot be combined with verbose and still builds stale artifacts.

### Help: `-h`, `--help`

Prints public help to stdout and returns 0 without building or executing. `vix help run` printed the same text locally.

### CMake arguments: `-m`, `--cmake`

Passes ordered configuration tokens to an existing external CMake project. `-m=-DKEY=VALUE` and `--cmake -DKEY=VALUE` are accepted forms; groups can repeat. It is rejected for native manifests and standalone sources and does not select a runnable target.

### Compiler arguments: `-c`, `--compiler`

For one standalone source, forwards compiler tokens via grouped, equals, or repeated forms. Examples are `-c -DVALUE=7` and `-c=-DVALUE=8`. The public normalizer also accepts single-token `--compiler-arg=<token>`. Project runs reject this option. Empty groups fail before construction.

### Linker arguments: `-l`, `--linker`

For one standalone source, forwards linker tokens by the same grouping rules. `--linker-arg=<token>` is an accepted single-token form. Project runs reject it. The meaning of forwarded flags depends on the selected external toolchain.

### Diagnostic modes

`--san` selects combined ASan and UBSan; `--asan`, `--ubsan`, and `--tsan` select one named instrumentation. At most one diagnostic request may appear, including repeated identical flags. Explicit modes apply to Vix-controlled standalone and native construction, not arbitrary external CMake projects. Compiler and runtime support varies by platform.

### Disable automatic diagnostics

`--diagnostics=off` selects no Vix instrumentation for this invocation, overriding the development default. It cannot be combined with an explicit mode. It does not disable compiler diagnostics, argument errors, or application stderr. External CMake already defaults to no Vix-selected instrumentation.

The public normalizer rejects historical or internal parser flags absent from help, including `--watch` and `--preset`; their parser branches do not establish a public Run contract. [`vix dev`](/docs/toolchain/commands/dev/) owns watching. Run accepts one target or source; format-1 standalone input requires `.cpp`, and arbitrary binaries are not project targets.

<a id="source-at-the-documented-revision"></a>

## Source code

The links below identify the earlier command-guide source snapshot. The version history above links to the published Vix 3.0.1 managed-runtime implementation.

- [RunCommand.cpp: Public normalization, dispatch, and help](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RunCommand.cpp)
- [RunFlow.cpp: Option parsing and exit presentation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunFlow.cpp)
- [RunScript.cpp: Standalone construction and cache](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunScript.cpp)
- [RunProcess.cpp: Child execution and stream observation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/run/RunProcess.cpp)
- [RunDetail.hpp: Run plans and execution state](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/commands/run/RunDetail.hpp)
- [DiagnosticMode.hpp: Diagnostic request precedence](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/commands/DiagnosticMode.hpp)
- [NativeDevelopmentRuntime.cpp: Native target construction and execution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)
- [ProjectDiscovery.cpp: Project authority discovery](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [TargetSelection.cpp: Runnable target selection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/TargetSelection.cpp)

## Related documentation

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix dev`](/docs/toolchain/commands/dev/)
- [Global CLI options](/docs/toolchain/commands/global/)
- [Build system](/docs/toolchain/build-system/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Diagnostics](/docs/diagnostics/)
- [Standard Input and Output](/docs/standard/input-output/)
- [Standard Arguments](/docs/standard/arguments/)
