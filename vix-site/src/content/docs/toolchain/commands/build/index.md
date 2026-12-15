# `vix build`

`vix build` constructs a project target or one C++ source file. It compiles and links; it does not start the resulting program. A native project is described by `vix.toml` and, on the qualified Linux host described below, is constructed by the Vix build engine. An existing external CMake project is a separate compatibility path. Both require a working C++ toolchain; Vix does not supply a C++ compiler.

```text
vix build [target|source.cpp] [options]
```

With no positional argument, Vix discovers a project from the current directory upward and builds its buildable targets. A target name selects that target and its dependencies. A `.cpp` path selects the single-source workflow, even when invoked within a project. In contrast, [`vix run`](/docs/toolchain/commands/run/) constructs as needed and then executes a project target, while `vix main.cpp` constructs as needed and executes a standalone source. A failed build returns a nonzero status and must not be treated as a runnable result.

The observations on this page were made on Linux x86-64 with installed `vix 3.0.0-dev.127227c`. The inspected Vix checkout is `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, with CLI source at [`076a8be52e91219d7ed5425770acf73f28750440`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440) and its native engine dependency at `53812205c13c51bdc787ba9642f3338f6a210737`. The installed CLI identifies a **different revision** from the inspected CLI source; its commit was not available in this checkout for a complete source diff. No difference was established for the exercised public syntax, but source-only paths are not claimed as installed-binary validation. The shown output and artifact checks come from the installed binary. Build timings and internal context names are observations, not stable output contracts.

## Command help

This is the complete output of `vix build --help` from the installed CLI. `vix help build` returned the same text.

```console
$ vix build --help
Usage:
  vix build [target|source.cpp] [options]

Build a project target or one C++ source file.

Arguments:
  [target]                  Optional project target
  [source.cpp]              Build a single C++ source file

Options:
  -d, --dir <path>          Project directory
  -j, --jobs <n>            Number of parallel jobs
  --clean                   Remove Vix build state, then rebuild
  -p, --platform <triple>   Build for a target platform
  -o, --out <path>          Output path for one source file
  -r, --release             Build with release settings
  --verbose                 Show additional build details
  -q, --quiet               Reduce command output
  -h, --help                Show this help

Advanced:
  -m, --cmake <args...>    Configure arguments for external CMake projects
  -c, --compiler <args...> Compiler arguments for one source file
  -l, --linker <args...>   Linker arguments for one source file
  Groups end at another group or Vix option; use -c=<arg> for collisions.

Diagnostics:
  Diagnostics are off by default; select a mode explicitly.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
Examples:
  vix build
  vix build app
  vix build src/tool.cpp
  vix build -r -j 8
  vix build -m=-DFOO=ON
  vix build --platform aarch64-linux-gnu
```

The help describes the accepted syntax. [Platform selection](#target-platforms) has mode-specific limits that cannot be inferred from the help line alone. The [option reference](#public-options) explains each flag.

## One source file

Create `main.cpp` in an otherwise empty working directory.

**main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
}
```

**Terminal**

```console
$ vix build main.cpp
Compiling main...
Compiling main 0.75s
Finished debug build in 0.79s
Output ./main
$ ./main
Hello, Vix!
```

The compiler progress above was written to stderr and the summary to stdout. The example produced `./main` in the invocation directory on this Unix host. Windows uses an `.exe` suffix. The command accepts one `.cpp` input; the public format-1 interface rejects `.cc` and `.cxx` as single-source suffixes. Its direct script compiler and SDK are separate from the native manifest planner.

A source in another directory still publishes the default executable in the **invocation** directory:

**src/other.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Other source");
}
```

**Terminal**

```console
$ vix build src/other.cpp
Compiling other...
Compiling other 0.77s
Finished debug build in 0.81s
Output ./other
```

Use `--out` for another output name. The destination's parent directory must already exist; Vix does not create it. `--out` is relative to the invocation directory unless absolute. The following commands were run after creating `bin/`:

```console
$ vix build main.cpp -o bin/hello
Finished debug build in 0.04s
Output ./bin/hello
$ vix build main.cpp --release -o release/hello
Compiling main...
Compiling main 0.81s
Finished release build in 0.85s
Output ./release/hello
```

The second command above was run after creating `release/`. The first command reused an already compiled script artifact; changing to release settings compiled again. On this installation, an unchanged default build reported:

```console
$ vix build main.cpp
Up to date main
Output ./main
```

Changing the source or construction arguments causes the script build cache to reconsider compilation. `--clean` is accepted for one source, but this installed CLI still reported `Up to date main` for an unchanged source after `vix build main.cpp --clean`; do not use that flag as proof that the direct script cache was purged. The published executable also depends on the host loader, C++ runtime, system libraries, and possibly SDK-managed dynamic libraries. This particular `main` linked against system `libstdc++`, `libc`, `libm`, and `libgcc_s`; it had no `.vix-runtime/` companion. When a used SDK component needs a managed dynamic library, standalone publication can create a companion `.vix-runtime/<SDK fingerprint>/` directory and a relative runtime search path. Distribute that companion with the executable when present. Publication refuses an unsafe destination, including a missing parent, and a failed build must not be assumed to have replaced an existing valid output.

## Native projects: `vix.toml` and the engine

The smallest useful native project has a format-1 manifest and at least one buildable target. The project name identifies the project; the target name identifies what can be built. Sources are listed explicitly. There is no implicit scan of `src/`.

**Project files**

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "hello"
cxx-standard = "c++20"

[[targets]]
name = "hello"
kind = "executable"
sources = ["src/main.cpp"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
}
```

**Terminal**

```console
$ vix build
Compiling hello...
Compiling hello 0.71s
Linking hello 0.08s
Finished debug build in 0.84s
$ vix build
Up to date
$ vix build hello --verbose
Up to date hello
```

On the tested host, the executable was under `.vix/build/<context>/backend/hello`, with an object under `backend/objects/hello/`. The context directory is derived from configuration and toolchain identity; do not hard-code its hash. `.vix/build/` contains intermediate objects, dependency files, signatures, and build state. It is not itself a distribution layout. The native build did not produce `./hello`; [`vix run hello`](/docs/toolchain/commands/run/) selects and launches the built target.

The native engine uses the manifest to form a graph of compile and link tasks. On qualified Linux x86-64, ordinary native projects use that engine without requiring CMake or Ninja. A compatible compiler, linker, archiver, system libraries, and appropriate SDK are still required. External CMake projects follow their separate integration path. The tools used to build Vix itself do not define the requirements for building a Vix application.

The audited source selects a CMake compatibility backend on hosts where the native planner is not enabled, and when a resolved native package target requires an external CMake-config package. That backend requires CMake and Ninja. In the same wrapper test, an external CMake project failed at configuration with `BLOCKED cmake`. A native project using such a package also needs the compatibility tools. The native planner rejects nonempty `CXXFLAGS` and `CPPFLAGS` environment variables because it cannot account for their effects in its build plan; use supported manifest declarations instead. Do not treat the Linux qualification above as a portability guarantee for macOS, Windows, Android, or another architecture; those paths were not executed in this audit.

### Manifest fields that affect construction

The format-1 parser accepts only `format`, `project`, `packages`, `targets`, and `tests` at the root. `[project]` accepts `name` and `cxx-standard`. A target accepts `name`, `kind`, `sources`, `cxx-standard`, `includes`, `uses`, `definitions`, `package-uses`, and `sdk`. Unknown fields fail parsing rather than silently becoming compiler options. The [manifest reference](/docs/toolchain/manifests/vix-toml/) gives each field's exact schema and validation rules.

| Declaration | Build effect |
| --- | --- |
| `format = 1` | Selects the supported manifest format. |
| `[project].name` | Required project identity; does not name every output. |
| `[project].cxx-standard` | Optional `c++20` or `c++23` default; the qualified planner defaults to C++20. |
| `[[targets]].name` and `kind` | Unique target identity and `executable`, `static`, `shared`, or `interface` artifact model. |
| `sources` | Explicit, normalized project-relative inputs; compiled targets require at least one. |
| `[targets.includes]` | Project-relative include roots, grouped by `private`, `public`, or `interface`. |
| `[targets.definitions]` | Logical `NAME` or `NAME=value` defines, without a compiler `-D` prefix, by visibility. |
| `[targets.uses]` | Edges to other project targets, by visibility. |
| `[targets.sdk]` | `private` or `public` installed SDK component requirements. |
| `[[packages]]` and `[[targets.package-uses]]` | Resolved package requirements and selected exported targets. |
| `[[tests]]` | Named executable test registrations for [`vix test`](/docs/toolchain/commands/test/); `vix build` constructs targets but does not run tests. |

The supported visibility values are `private` (current target), `public` (current target and consumers), and `interface` (consumers). Executables accept private usage; interface targets provide interface usage; libraries can expose public and interface usage. Source and include paths are checked against the project root, including symlink resolution. Cycles, unknown target references, duplicate names, invalid kinds, missing required sources, and invalid definitions fail validation. A `[project]` table does not accept a version, output directory, profile, arbitrary compiler flags, linker flags, or platform conditionals in format 1. There is likewise no native manifest field for arbitrary system libraries or local filesystem package paths; use supported SDK components, declared target dependencies, Registry or Git package requirements, or an external build integration as appropriate. Do not add an invented `[build]` or `[profile.release]` table.

### Multiple source files and target dependencies

This project builds a static library and an executable. The library publishes its include directory to its consumer, and the executable names the library through `uses`.

**vix.toml**

```toml
format = 1
[project]
name = "multi"

[[targets]]
name = "lib"
kind = "static"
sources = ["src/lib.cpp"]
[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["lib"]
```

**include/lib.hpp**

```cpp
#pragma once

int answer();
```

**src/lib.cpp**

```cpp
#include "lib.hpp"

int answer()
{
    return 42;
}
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>
#include "lib.hpp"

int main()
{
    vix::print(answer());
}
```

**Terminal**

```console
$ vix build app
Compiling app...
Compiling lib...
Linking lib...
Compiling app 0.76s
Compiling lib 0.02s
Linking lib 0.10s
Linking app 0.08s
Finished debug build in 0.90s
$ vix build
Up to date
```

The observed context contained `backend/app`, `backend/liblib.a`, and separate `.o` and `.o.d` files for both sources. The archive name reflects the target named `lib`; it is not a recommendation to name every library `lib`. An unselected target is not necessarily built: selecting `app` constructs its dependency closure, while no target selects all buildable project targets in this native route. A target named `all` is treated as the no-selection form. An unknown name failed with status 2 and [`error[B0000]`](/docs/diagnostics/B0000/):

```console
$ vix build missing
error[B0000]: Native build failed
  = note: native target dependency is missing: missing
```

### Other target kinds and usage requirements

`kind = "shared"` compiles and links a shared library. This complete manifest and source produced `backend/libvalue.so` on the tested Linux host:

**vix.toml**

```toml
format = 1
[project]
name = "shared"
[[targets]]
name = "value"
kind = "shared"
sources = ["src/value.cpp"]
```

**src/value.cpp**

```cpp
extern "C" int value()
{
    return 7;
}
```

**Terminal**

```console
$ vix build
Compiling value 0.02s
Linking value 0.03s
Finished debug build in 0.08s
```

An interface target has no compiled sources or library file. It supplies requirements to targets using it. This tested configuration propagates a preprocessor definition to `app`:

**vix.toml**

```toml
format = 1
[project]
name = "interface"
[[targets]]
name = "settings"
kind = "interface"
[targets.definitions]
interface = ["VALUE=7"]
[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[targets.uses]
private = ["settings"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print(VALUE);
}
```

**Terminal**

```console
$ vix build
Compiling app...
Compiling app 0.77s
Linking app 0.08s
Finished debug build in 0.91s
```

The same visibility mechanism applies to include paths and target uses. A target can override the project C++ standard with `cxx-standard = "c++23"`; changing the tested single-target project's setting from `c++20` to `c++23` caused both compilation and linking again. The native planner passes `-std=c++20` or `-std=c++23` to the host compiler. It uses `-g` for development and `-O3` for release in the inspected Linux planner; explicit sanitizer selection adds its own debug and instrumentation flags. These flags are implementation behavior of that planner, not a promise that every backend uses identical flags.

### Packages, SDK components, and tests

The manifest's `[[packages]]` entries specify Registry or Git package requirements. A Registry entry identifies its registry, publisher, name, and exactly one `exact` or `compatible` semantic version. A Git entry identifies a repository and one `commit`, `tag`, or `branch` selector. `[[targets.package-uses]]` binds a declared package alias and exported target to a consuming target; declaring a package alone does not link all of its exports. Resolution can acquire metadata and content, maintain `vix.lock`, and fail before compilation. In the audited CLI source, the native engine planner still reports that a target's `package-uses` is not represented by its plan. A resolved external CMake-config package used by a target selects the CMake compatibility route; other package uses should not be assumed buildable through the native planner merely because the manifest parses. The [dependency guide](/docs/toolchain/dependencies/) and [manifest reference](/docs/toolchain/manifests/vix-toml/) describe the resolution contract. This page's package behavior is source-inspected; no network-backed package example was executed here, so it is not presented as a captured build transcript.

`[targets.sdk]` declares built-in SDK components by their published component names, with `private` and `public` arrays. The planner loads verified component metadata from the selected SDK to obtain include roots, compile and link options, libraries, and system dependencies. An SDK header's existence alone is not proof that a native target has the required link requirements. The simple `vix::print()` programs above built with the installed SDK without an explicit component entry. SDK availability and version remain installation-dependent.

A registered test refers to an executable target. The following configuration was built and then tested; `vix build` did not execute `app`.

**vix.toml**

```toml
format = 1
[project]
name = "test"
[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
[[tests]]
name = "smoke"
target = "app"
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("tested");
}
```

**Terminal**

```console
$ vix build
Compiling app...
Compiling app 0.72s
Linking app 0.08s
Finished debug build in 0.85s
$ vix test
Compiling app...
Compiling app 0.82s
Linking app 0.08s
Testing test
Testing smoke 0.01s
    smoke ... ok
Finished 1 passed, 0 failed
```

## Build configuration and incremental construction

`vix build` uses development settings by default. `-r` and `--release` select release settings. On the qualified native Linux engine, this changes the compiler arguments from `-g` to `-O3` and creates a distinct build context. It does not change `[project].cxx-standard` or a target's override. The installed CLI produced:

```console
$ vix build --release
Compiling hello...
Compiling hello 0.70s
Linking hello 0.08s
Finished release build in 0.80s
```

This transcript used the first `hello` project above, before later edits. Release mode does not guarantee a smaller or faster executable for every program, and it does not imply sanitizer instrumentation. Build instrumentation is off by default even in development mode.

For a native target, the engine plans tasks from the manifest and selected dependencies. It can reuse compiled objects when the source, observed headers, command identity, relevant include search state, SDK/toolchain identity, and expected outputs still match. Linking can be skipped when the link inputs and artifact remain valid. A missing expected artifact must be reconstructed rather than reported up to date. The engine records `.o.d` header dependencies; this does not establish perfect dependency discovery for every possible compiler input. Changing environment inputs or concurrent files during planning may cause a rebuild or a failure.

The following is the observed sequence for the single-target `hello` project. After the first unchanged build shown above, editing `src/main.cpp`, adding and including `src/message.hpp`, editing that header, changing the manifest's C++ standard, and cleaning each caused a rebuild:

```console
$ vix build
Up to date
$ vix build
Compiling hello...
Compiling hello 0.83s
Linking hello 0.08s
Finished debug build in 0.96s
$ vix build
Compiling hello...
Compiling hello 0.80s
Linking hello 0.09s
Finished debug build in 0.95s
$ vix build
Compiling hello...
Compiling hello 0.96s
Linking hello 0.13s
Finished debug build in 1.16s
$ vix build
Compiling hello...
Compiling hello 0.74s
Linking hello 0.07s
Finished debug build in 0.86s
$ vix build --clean
Compiling hello...
Compiling hello 0.86s
Linking hello 0.08s
Finished debug build in 0.96s
```

The repeated commands above correspond, in order, to **unchanged**, **source edited**, **new header included**, **header edited**, **manifest changed**, and **clean**. The edited source and header were ordinary variants of the earlier hello program. The `--clean` native path removes the selected Vix build context and reconstructs it; other configuration contexts may remain. It does not delete project sources or arbitrary outputs. The standalone direct script route and external CMake route use different cache mechanisms; this sequence establishes only native engine behavior. An external CMake build was up to date on its second invocation, but CMake/Ninja determined that backend's work.

`-j 4` requests four parallel jobs. Independent compilation tasks may overlap, while dependency edges still constrain linking. The default job count is chosen by the engine; `--jobs 0` was accepted and uses the engine's automatic selection on this installation. Prefer a positive integer when setting a limit. Noninteger input fails, and a separated negative value such as `-j -1` is parsed as missing; `--jobs=-1` was accepted by this CLI and should not be used as a documented parallelism setting. No speedup is guaranteed by increasing jobs; the compiler, memory, and storage remain shared resources.

```console
$ vix build -j 4
Up to date
```

## Target platforms

`-p, --platform <triple>` is accepted publicly and normalized to an internal platform selection. `native` selects the host default. A target triple names a desired compiler and SDK environment; it does not provide a compiler or linker. The three build modes differ materially:

| Mode | Installed Linux behavior |
| --- | --- |
| Native `vix.toml` engine | The public platform value was accepted but **not forwarded** to the native planner in the audited path. `--platform aarch64-linux-gnu` reported `Up to date` for an existing x86-64 artifact. Do not use this combination as proof of cross compilation. |
| Standalone `.cpp` | The public value was accepted, but the standalone build delegation did not forward it. A requested AArch64 build published an x86-64 ELF executable. |
| External CMake project | The value reaches CMake toolchain selection. A compatible cross compiler, linker, SDK, and system libraries are still required; parsing and configuration alone do not prove a usable target artifact. |

For the standalone example, the observed check was:

```console
$ vix build main.cpp --platform aarch64-linux-gnu -o bin/cross
Finished debug build in 0.04s
Output ./bin/cross
$ file bin/cross
bin/cross: ELF 64-bit LSB pie executable, x86-64, version 1 (GNU/Linux), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, BuildID[sha1]=722c1560ce7ce833e8a02501872eed9f9847bca0, for GNU/Linux 3.2.0, not stripped
```

The exact `file` metadata depends on the local toolchain. The architecture is the relevant observation. External CMake cross construction was attempted with `aarch64-linux-gnu`; it reached a cross compiler but failed at link time because its linker was unavailable. Therefore this environment did not validate a successful cross-target artifact. Platform selection on other hosts was not executed.

## Advanced compiler and linker arguments

For one `.cpp` file, `-c`/`--compiler` forwards compiler tokens and `-l`/`--linker` forwards linker tokens. Repeated groups accumulate. A group consumes tokens up to another forwarding group or recognized Vix option. Use an attached form such as `-c=-DVALUE=1` or `--linker=-Wl,--as-needed` when a forwarded token could be interpreted as a Vix option. The tokens are passed as arguments, without shell evaluation. A group with no argument fails. The internal normalization recognizes some historical option names as boundaries, but those names are **not** thereby public options.

This standalone invocation was built successfully:

```console
$ vix build main.cpp -c=-DDEMO=1 -l=-Wl,--as-needed -o args/hello
Compiling main...
Compiling main 0.79s
Finished debug build in 0.84s
Output ./args/hello
```

`args/` already existed. The same mechanism accepted two repeated `--compiler=` groups and one `--linker=` group. Compiler and linker groups are rejected for native and external project builds. For native projects, use the supported manifest fields for language standard, definitions, includes, target uses, and SDK/package dependencies. Format 1 does not offer a general manifest escape hatch for arbitrary compiler or linker flags.

## External CMake projects

If discovery finds `CMakeLists.txt` and no `vix.toml` at the same project root, `vix build` treats the directory as an existing external CMake project. It configures the project, then constructs the default or named CMake target using the external tools. `-m`/`--cmake` forwards CMake **configure** arguments, not compiler arguments or native manifest fields. CMake and Ninja must be available for this path. Vix retains CMake build state under `.vix/build/`; CMake/Ninja own their dependency checks and generated backend files. A different configure argument can create or select different state. A directory containing both authority files at the same level is rejected rather than guessing which build model is intended.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(external LANGUAGES CXX)
add_executable(external main.cpp)
```

**main.cpp**

```cpp
int main()
{
    return 0;
}
```

**Terminal**

```console
$ vix build
Configuring project
Compiling external
Linking external
Finished debug build in 0.1s
$ vix build
Up to date
$ vix build external -m=-DCMAKE_BUILD_TYPE=Release
Configuring project
Compiling external
Linking external
Finished debug build in 0.1s
```

The last summary says `debug` because the Vix `--release` switch was not selected; passing a CMake variable through `-m` is not a substitute for changing Vix's own profile label. The external backend's actual CMake configuration is controlled by the forwarded variable and project. The project's built executable was in its CMake backend directory, not published as `./external`. This compatibility mode is for an existing CMake project; it is not a prerequisite for the native examples above.

## Public options

These are the public options in the installed help and audited public argument normalizer. Each link goes to the corresponding contract below. `Yes` means the option is accepted and has the described effect for that mode; `Accepted` means it parses but an important effect is missing or differs. `No` means the mode rejects it.

| Option | Standalone `.cpp` | Native `vix.toml` | External CMake |
| --- | --- | --- | --- |
| [`-d`, `--dir`](#directory-d-dir) | Accepted as base setting; source path remains explicit | Yes | Yes |
| [`-j`, `--jobs`](#parallel-jobs-j-jobs) | Yes | Yes | Yes |
| [`--clean`](#clean-clean) | Accepted; direct cache may still report up to date | Yes | Yes |
| [`-p`, `--platform`](#platform-p-platform) | Accepted, ineffective in tested path | Accepted, ineffective in tested path | Forwarded; target toolchain required |
| [`-o`, `--out`](#output-o-out) | Yes | No | No |
| [`-r`, `--release`](#release-r-release) | Yes | Yes | Yes |
| [`--verbose`](#verbose-verbose) | Yes | Yes | Yes |
| [`-q`, `--quiet`](#quiet-q-quiet) | Yes | Yes | Yes |
| [`-h`, `--help`](#help-h-help) | Yes | Yes | Yes |
| [`-m`, `--cmake`](#cmake-arguments-m-cmake) | No | No | Yes |
| [`-c`, `--compiler`](#compiler-arguments-c-compiler) | Yes | No | No |
| [`-l`, `--linker`](#linker-arguments-l-linker) | Yes | No | No |
| [`--san`, `--asan`, `--ubsan`, `--tsan`](#diagnostic-modes) | Yes where compiler supports them | Yes where compiler supports them | No |

### Directory: `-d`, `--dir`

`-d <path>` or `--dir <path>` sets the directory from which project discovery starts. Discovery walks toward parent directories and selects the first `vix.toml` or `CMakeLists.txt`; both at one level are ambiguous. With a standalone source, the source argument still names the file and output is relative to the invocation directory. A nonexistent or undiscoverable project fails. `--dir=<path>` is accepted; a missing value is an argument error. The path may also be relative, as in `vix build --dir project` from its parent directory.

### Parallel jobs: `-j`, `--jobs`

`-j <n>`, `--jobs <n>`, and `--jobs=<n>` supply a job count to the selected construction engine. Omission uses its default. The tested native engine accepts `4` and accepts `0` for automatic selection. Invalid text reports an argument/runtime diagnostic; positive integers are the portable documented choice. The count limits concurrent build tasks; it is not a memory limit or performance promise.

### Clean: `--clean`

`--clean` resets selected Vix build state before constructing. In the native engine, the inspected implementation removes only the verified build-context directory for the chosen configuration and recreates it, so another profile's context may remain. The external CMake path resets its selected state and reconfigures. The standalone source path accepted `--clean` yet an unchanged local source still reported `Up to date`; it did not demonstrate a forced direct-script recompilation. Cleaning is not a source-file deletion command.

### Platform: `-p`, `--platform`

`-p <triple>` and `--platform <triple>` accept a target triple; `native` names the host. The [platform table](#target-platforms) states which modes actually forward the selection. A missing value fails. For external CMake, missing cross tools or SDK/link inputs can fail at configuration, compilation, or linking; the tested AArch64 attempt failed at linking.

### Output: `-o`, `--out`

`-o <path>` and `--out <path>` select the published standalone executable path. The path may be relative to the current invocation directory or absolute, but its parent must exist. Vix rejects `--out` for project builds and refuses unsafe publication destinations. Without it, the executable uses the source stem in the invocation directory, with the platform suffix. An empty or absent value fails.

### Release: `-r`, `--release`

Selects release settings instead of the default development settings. In the tested native Linux planner, the release configuration uses `-O3` instead of development `-g`, and has separate build state. It does not automatically select sanitizers. Other backends choose their own corresponding release configuration. The CLI switch selects a build profile; it does not rewrite `vix.toml`.

### Verbose: `--verbose`

Adds construction detail, including cache and strategy information for a standalone source. It may expose compiler commands, backend paths, and retained evidence. It cannot be combined with `--quiet`. The exact wording is not stable build data. In a tested unchanged standalone build, stdout still said `Up to date main` and `Output ./main`; stderr additionally reported `script strategy: direct`, cache checks, and `rebuild reason: cache hit`.

### Quiet: `-q`, `--quiet`

Suppresses ordinary progress and successful-build summaries. The tested up-to-date native build exited 0 with no stdout or stderr. It does not turn construction failures into success or promise silence for diagnostic output. It cannot be combined with `--verbose`.

### Help: `-h`, `--help`

Prints the command help and exits successfully without constructing. [`vix help build`](#command-help) is another way to read the same help. The captured output appears at the start of this page.

### CMake arguments: `-m`, `--cmake`

For an external CMake project only, forwards one or more configure arguments. `-m=-DNAME=VALUE` and `--cmake=-DNAME=VALUE` keep a leading dash as part of an argument. Groups may be repeated and end at another group or a Vix option. A missing group value fails. Native projects and standalone source builds reject CMake arguments; a package-triggered native compatibility backend does not turn the public manifest into an arbitrary CMake project.

### Compiler arguments: `-c`, `--compiler`

For one `.cpp` source only, forwards one or more compiler arguments. Short, long, and attached forms are accepted. Repeated groups accumulate. Use attached syntax for a token that conflicts with Vix option parsing. Missing values and incompatible project modes fail. The option does not configure the compiler for a native `vix.toml` target.

### Linker arguments: `-l`, `--linker`

For one `.cpp` source only, forwards one or more linker arguments. It follows the same grouping and collision rules as `--compiler`. Use a token appropriate for the selected compiler driver and linker, such as the tested `-Wl,--as-needed`; unsupported flags cause the underlying tool to fail. Native and external project builds reject this forwarding option.

### Diagnostic modes

`--san` selects AddressSanitizer and UndefinedBehaviorSanitizer together; `--asan` selects AddressSanitizer; `--ubsan` selects UndefinedBehaviorSanitizer; `--tsan` selects ThreadSanitizer. A single mode may be selected. Vix's default for **`vix build`** is none; defaults of `vix run`, `vix dev`, and `vix test` are separate command policies. A selected mode affects compilation and linking, changes the native build context, and requires a compatible compiler and runtime on the selected platform. It does not run the program or diagnose a runtime error during the build itself. The local Linux native builds succeeded with each of `--asan`, `--ubsan`, and `--tsan`; standalone builds succeeded with `--asan` and `--san`. Release plus `--asan` built successfully. An arbitrary external CMake project rejects these Vix modes; configure instrumentation through that project's own CMake settings. Some sanitizer combinations are incompatible, so the public interface rejects multiple mode flags rather than merging them.

```console
$ vix build main.cpp --san --asan
error[A0000]: Choose at most one diagnostic mode (--san, --asan, --ubsan, or --tsan).
```

The rejected combination is an [`error[A0000]`](/docs/diagnostics/A0000/) argument diagnostic; no build starts.

## Build output, failures, and exit status

### Locked Registry packages and revocation

A native build prepares package content from the current `vix.lock` before compiling dependent targets. When online acquisition checks authenticated Registry metadata, a locked release that has become revoked is rejected even if its bytes remain cached. The build reports a package-preparation failure through [`error[B0000]`](/docs/diagnostics/B0000/) with the revocation evidence in its notes. A lockfile fixes the selected version and digest; it does not override later authenticated revocation.

Offline operation cannot discover a revocation it has never received, but trusted revocation state already stored locally remains effective. Use [`vix install`](/docs/toolchain/commands/install/) for explicit locked acquisition and [`vix update`](/docs/toolchain/commands/update/) to resolve an eligible replacement allowed by the declared requirement. Review source compatibility before building against a different version. See the [Registry lifecycle contract](/docs/toolchain/registry/) for the distinction between deprecated, yanked, and revoked releases.

Normal output identifies compilation, linking, the profile, elapsed time, a standalone published path, or an up-to-date result. Progress, summary, and compiler diagnostics can use different streams: the first standalone build sent compile progress to stderr and its summary to stdout; native progress in the tested project appeared on stdout. Do not parse human-readable timing lines as a build protocol. In a shell or automation, use the process exit status: zero means this command reported success, nonzero means it did not. Exact nonzero numbers vary with argument handling, compiler/linker execution, and external tools; do not rely on a universal code table for all backends. `--quiet` suppresses normal success output without changing the status.

An invalid public option was rejected before construction:

```console
$ vix build main.cpp --bogus
error[A0000]: Unknown build option: --bogus
  = help: Use: vix build --help
```

See [`error[A0000]`](/docs/diagnostics/A0000/) for argument diagnostics. A missing project reported [`error[R0000]`](/docs/diagnostics/R0000/):

```console
$ vix build
error[R0000]: No native vix.toml or external CMake project was discovered.
```

The command above ran in an empty directory. A directory containing both `vix.toml` and `CMakeLists.txt` at its discovered root reported [`error[R0000]`](/docs/diagnostics/R0000/) with the message `Project contains both vix.toml and CMakeLists.txt; project authority is ambiguous.` The correction is to select one project authority. Missing source files, invalid paths, or invalid manifests fail before or during planning. For example, a manifest declaring `sources = ["missing.cpp"]` for an executable reported [`error[B0000]`](/docs/diagnostics/B0000/):

```console
$ vix build
error[B0000]: Native build failed
  = note: native project paths are invalid or missing
```

The local `vix.toml` for that command contained a valid format-1 project and one executable target but no `missing.cpp`; creating the file or correcting the path resolves this particular failure. Omitting the required `format` field reported [`error[B0000]`](/docs/diagnostics/B0000/) with `required field is missing` as a note. A missing C++ header is reported more specifically. The following files were built together:

**vix.toml**

```toml
format = 1
[project]
name = "badheader"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

**Terminal**

```console
$ vix build
Compiling app 0.01s
compilation terminated.
error[C1001]: absent.hpp: No such file or directory
  --> main.cpp:1:10
  |
1 | #include "absent.hpp"
  |          ^~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

The correction is to provide the header or fix the include name and `[targets.includes]`. [`error[C1001]`](/docs/diagnostics/C1001/) is selected when the compiler evidence supports that classification. Other compiler messages can fall back to [`error[C0000]`](/docs/diagnostics/C0000/). These complete files produced the observed generic compiler finding:

**vix.toml**

```toml
format = 1
[project]
name = "syntax"
[[targets]]
name = "syntax"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
int main()
{
    return;
}
```

**Terminal**

```console
$ vix build
Compiling syntax 0.01s
main.cpp: In function ‘int main()’:
error[C0000]: return-statement with no value, in function returning ‘int’ [-fpermissive]
  --> main.cpp:3:5
  |
3 |     return;
  |     ^~~~~~
```

The compiler's temporary root was removed from the displayed output. The target in this project was named `syntax`. Returning an integer value fixes this example. The next project calls a declared function without defining it.

**vix.toml**

```toml
format = 1
[project]
name = "link"
[[targets]]
name = "link"
kind = "executable"
sources = ["main.cpp"]
```

**main.cpp**

```cpp
int missing();

int main()
{
    return missing();
}
```

**Terminal**

```console
$ vix build
Compiling link 0.02s
Linking link 0.03s
/usr/bin/ld: [temporary object path]: in function `main':
collect2: error: ld returned 1 exit status
error[L1001]: [source path]:5:(.text+0x9): undefined reference to `missing()'
```

The linker failure was classified [`error[L1001]`](/docs/diagnostics/L1001/) because the missing definition is evidenced by linker output. Providing the definition in a listed source or linked target fixes it. The temporary object and source roots in this captured output are redacted; the diagnostic identity and source line remain as observed. Generated object paths are not stable application paths. Vix preserves compiler/linker output and source locations when available, but external tool formats and classification coverage vary; the [diagnostic guide](/docs/diagnostics/classification/) explains fallback identities. A failed compile or link can leave intermediate state; it does not create a successful new target artifact. Verify the status before using any previous artifact.

## Source code

- [BuildCommand.cpp — Public argument normalization and build dispatch](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp)
- [AdvancedArgumentGroups.hpp — Advanced argument groups](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/AdvancedArgumentGroups.hpp)
- [TomlParser.cpp — Manifest parsing](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [NativeDevelopmentRuntime.cpp — Native development runtime](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)
- [NativeBuildPlanner.cpp — Native build planning](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)

## Related documentation

- [Build system](/docs/toolchain/build-system/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Global CLI options](/docs/toolchain/commands/global/)
- [`vix run`](/docs/toolchain/commands/run/)
- [Diagnostics](/docs/diagnostics/)
