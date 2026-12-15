# `vix.toml`

`vix.toml` describes a native Vix project. It declares named targets, their source files and usage requirements, optional package roots, and test registrations. The format-1 file is declarative: it does not execute build commands. The parser rejects unknown keys, wrong TOML types, unsupported format versions, and invalid relationships. A project without package dependencies needs only this file and its sources.

The audited Vix checkout is `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, including CLI source [`076a8be52e91219d7ed5425770acf73f28750440`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). The examples were run separately with installed `vix 3.0.0-dev.127227c` on Linux x86-64. The two revisions are not asserted to be identical. The native engine and artifact observations below describe this tested host; other target systems require their own toolchain and validation.

## Schema at a glance

| Table or field | Role |
| --- | --- |
| [`format`](#field-format) | Required integer `1`, selecting this grammar. |
| [`[project]`](#field-project) | Required project [`name`](#field-project-name) and optional [`cxx-standard`](#field-project-cxx-standard). |
| [`[[targets]]`](#field-targets) | Required array of named executable, static, shared, or interface targets; `targets = []` parses but cannot be built. |
| [`targets.sources`](#field-targets-sources) | Explicit translation units for compiled targets. |
| [`targets.includes`](#field-targets-includes), [`targets.definitions`](#field-targets-definitions), [`targets.uses`](#field-targets-uses) | Include roots, preprocessor definitions, and edges to project targets, each grouped by visibility. |
| [`targets.sdk`](#field-targets-sdk) | Explicit installed SDK component requirements. |
| [`[[packages]]`](#field-packages) and [`[[targets.package-uses]]`](#field-targets-package-uses) | Root package requirements and target-level use of exported package targets. |
| [`[[tests]]`](#field-tests) | Names of executable targets for `vix test` to run. |

The root accepts only `format`, `project`, `packages`, `targets`, and `tests`. Table names and field names are literal and case-sensitive. A target's `package-uses`, `includes`, `uses`, `definitions`, and `sdk` belong to the immediately preceding `[[targets]]` entry; TOML table placement changes ownership.

## Project identity and discovery

`vix.toml` is a regular file in the project root. Vix searches the invocation directory and then its parents for a native manifest or a `CMakeLists.txt`. It stops at the first directory containing either; both in the same directory cause an ambiguous-project-authority error. `-d`/`--dir` on relevant commands selects a directory for project discovery. A nested manifest is an independent project when invoked from inside that nested directory; it is not automatically part of its parent project.

[`[project].name`](#field-project-name) is a required, nonempty string. It identifies the project but does not implicitly create a target or choose an output filename. The format-1 project table has no version field. Target names are independent and must be unique. [`vix new`](/docs/toolchain/commands/new/) creates a named executable target; [`vix init`](/docs/toolchain/commands/init/) starts with `targets = []` and leaves existing sources untouched.

Paths in `sources` and `includes` resolve from the project root, even when a command is invoked from a subdirectory. They must be relative and remain inside that root after normalization and symbolic-link resolution. Absolute paths, path escapes, and backslashes are rejected by the native path validator. A declared source must exist as a regular file when construction needs it. An include root that exists must be a directory. No particular `src/`, `include/`, or `tests/` layout is required.

## Minimal executable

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
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

The manifest names a compiled executable target and its one translation unit. On the tested host, `vix build` put its executable and objects under `.vix/build/<context>/backend/`. That directory is build state; `<context>` depends on the configuration and toolchain. `vix run` selects the only executable, builds when needed, and executes it. For a source file without a project, use [`vix main.cpp`](/docs/toolchain/commands/run/#run-one-source-file) instead.

## Sources and include roots

A compiled target must list at least one source string. The native engine compiles each listed C++ translation unit; it does not recursively scan directories, expand globs, or compile a header by listing it as a source. A source's own directory is available for quoted includes. Use [`[targets.includes]`](#field-targets-includes) for other include roots. The tested native Linux planner rejects `.c` sources; do not treat a parseable source path as proof that the chosen compiler can build its language.

The [two-unit example](/docs/toolchain/manifests/#add-a-compilation-unit) gives complete source files. Its manifest is:

```toml
format = 1

[project]
name = "units"

[[targets]]
name = "units"
kind = "executable"
sources = ["src/main.cpp", "src/message.cpp"]
```

**Terminal** (with the files shown in the linked example):

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Two files
```

Moving a public header to `include/` changes the lookup requirement, not the number of compilation units. The library example below declares that include root explicitly.

## Targets and usage visibility

[`kind`](#field-targets-kind) accepts `executable`, `static`, `shared`, or `interface`. A compiled kind needs `sources`; an interface target cannot have compiled sources. `vix build` can select a named target and its dependencies; `vix run` needs an executable. A registration in `[[tests]]` also names an executable. The same project can contain several targets.

| Visibility | Effect on the declaring target | Effect on consumers through `uses` |
| --- | --- | --- |
| `private` | Applies to this target. | Does not propagate as a usage requirement. |
| `public` | Applies to this target. | Propagates to consumers. |
| `interface` | Describes consumers. | Propagates without applying to this target's compilation. |

Executables accept only private include, definition, target-use, and package-use entries. Interface targets accept interface entries for those groups. Static and shared libraries accept all three. `[targets.sdk]` has only `private` and `public` arrays; an interface target uses `public` for its consumer-facing SDK requirement. Invalid visibility is a validation error. A `uses` edge must name an existing target, cannot name itself, and cannot form a cycle.

There is an implementation limit to the visibility table above: the tested Linux native planner passed an `interface` include group to a **compiled library's own** compilation as well as to its consumers. Source inspection shows the same aggregation for definitions and direct target uses. Use `private` for implementation-only requirements, and do not rely on an `interface` group being excluded from the declaring compiled target. The include behavior was confirmed by compiling a library whose source could find a header only through its `interface` include group.

### Static library and executable

```text
library/
├── vix.toml
├── include/
│   └── math.hpp
└── src/
    ├── main.cpp
    └── math.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "library"

[[targets]]
name = "math"
kind = "static"
sources = ["src/math.cpp"]

[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**include/math.hpp**

```cpp
#pragma once

int add(int a, int b);
```

**src/math.cpp**

```cpp
#include "math.hpp"

int add(int a, int b)
{
    return a + b;
}
```

**src/main.cpp**

```cpp
#include "math.hpp"

#include <vix/Print.hpp>

int main()
{
    vix::print(add(2, 3));
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

The native engine produced `libmath.a` and `app` under `.vix/build/<context>/backend/`. The library's public include root reaches `app` through its private `uses` edge. The edge is private to `app` because no other target should inherit `app`'s library requirement. A static archive contains compiled objects; final consumers still need its link requirements.

### Shared library

The same source and header files above also built as a shared library when the `math` target used `kind = "shared"`; the complete manifest for that case is:

```toml
format = 1

[project]
name = "shared"

[[targets]]
name = "math"
kind = "shared"
sources = ["src/math.cpp"]

[targets.includes]
public = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**Terminal** (using the complete C++ files above):

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

The observed Linux artifact was `libmath.so` beside `app` in the backend directory. The native planner adds a relative runtime lookup for adjacent shared libraries. Distributing `app` alone does not guarantee that the loader can find `libmath.so`; include its required runtime libraries and test the resulting layout on the destination platform.

### Interface library

An interface target carries headers and usage requirements without producing a compiled library. For this project, `include/math.hpp` contains an inline function, and `src/main.cpp` is the same consumer shown above.

**include/math.hpp**

```cpp
#pragma once

inline int add(int a, int b)
{
    return a + b;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "interface"

[[targets]]
name = "math"
kind = "interface"

[targets.includes]
interface = ["include"]

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[targets.uses]
private = ["math"]
```

**Terminal** (with the `src/main.cpp` shown under the static library):

```console
$ vix build --quiet
$ vix run app --quiet --diagnostics=off
5
```

Only `app` was emitted as a target artifact; no `libmath` binary was created. The target models header-only reuse rather than an alternative compilation language.

## Definitions, language mode, and SDK requirements

[`[project].cxx-standard`](#field-project-cxx-standard) may be `c++20` or `c++23`. An omitted setting selects C++20 in the tested native planner. [`targets.cxx-standard`](#field-targets-cxx-standard) overrides it for that target. [`[targets.definitions]`](#field-targets-definitions) takes logical `NAME` or `NAME=value` strings without `-D` or `/D`. Names must be valid C++ macro identifiers. Duplicate or conflicting SDK component declarations fail validation. Supported SDK component names in the audited CLI are `Standard`, `Files`, `Process`, `Network`, `Concurrency`, `TLS`, `HTTP`, and `HTTPS`; availability and dependencies still depend on the installed SDK.

### Language mode and definitions

**vix.toml**

```toml
format = 1

[project]
name = "config"
cxx-standard = "c++20"

[[targets]]
name = "config"
kind = "executable"
sources = ["src/main.cpp"]
cxx-standard = "c++23"

[targets.definitions]
private = ["GREETING=1"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
#if GREETING == 1
    vix::print("Configured");
#endif
    return 0;
}
```

**Terminal**

```console
$ vix build --quiet --release
$ vix run --quiet --release --diagnostics=off
Configured
```

The tested planner passed `-std=c++23` and the definition to the compiler for this target. On this Linux engine, development compilation uses `-g`; release compilation uses `-O3`. A release option selects a build context, not a manifest `[profile]` table. Build and run choose their own diagnostic defaults and explicit sanitizer modes; see their command references. The native planner does not model arbitrary `CXXFLAGS` or `CPPFLAGS` environment effects and rejects nonempty values.

## Tests and multiple targets

`[[tests]]` gives a test name and the name of a declared executable target. It does not introduce a second source-discovery system or an assertion API. One executable can contain plain C++ checks or cases from GoogleTest, Catch2, or doctest. Vix builds and launches the registered executable and judges its process result. The library supplies any assertion syntax and per-case output.

**vix.toml**

```toml
format = 1

[project]
name = "tests"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[[targets]]
name = "check"
kind = "executable"
sources = ["tests/check.cpp"]

[[tests]]
name = "arithmetic"
target = "check"
```

**src/main.cpp** is the complete minimal program shown above.

**tests/check.cpp**

```cpp
int main()
{
    return 2 + 3 == 5 ? 0 : 1;
}
```

**Terminal** (after the first compilation):

```console
$ vix test --diagnostics=off
Testing arithmetic 0.00s
Testing tests
    arithmetic ... ok
Finished 1 passed, 0 failed
```

`vix test` runs from the project root. The `0.00s` value was observed locally and varies by environment. CTest belongs to the separate external CMake workflow. See [`vix test`](/docs/toolchain/commands/test/) for filtering, diagnostics, and third-party testing libraries.

The same manifest form was verified with established C++ testing libraries. The framework changes the test program's source and compile inputs; Vix still sees one registered executable:

| Library | Target inputs in the verified example | Complete example |
| --- | --- | --- |
| GoogleTest 1.14.0 | The test source plus upstream `gtest-all.cc` and `gtest_main.cc`, with the upstream include roots. | [GoogleTest with `vix test`](/docs/toolchain/commands/test/#googletest) |
| Catch2 v3.4.0 | The test source plus Catch2's amalgamated `.cpp`, with its header directory. | [Catch2 with `vix test`](/docs/toolchain/commands/test/#catch2) |
| doctest 2.4.12 | A test translation unit defining doctest's entry point and including its single header. | [doctest with `vix test`](/docs/toolchain/commands/test/#doctest) |

## Package requirements

`[[packages]]` declares direct Registry or Git requirements. It does not itself select a version or make every package export available to every target. Resolution produces [`vix.lock`](/docs/toolchain/manifests/vix-lock/); [`[[targets.package-uses]]`](#field-targets-package-uses) binds a project target to a declared alias and exported package target. [`vix add`](/docs/toolchain/commands/add/) can write these declarations and lock the graph; [`vix install`](/docs/toolchain/commands/install/) materializes a locked graph.

A Registry declaration has `alias`, `source = "registry"`, `registry`, `publisher`, `name`, and a `requirement` table containing exactly one `exact` or `compatible` version. An exact requirement selects that version; a compatible requirement selects an eligible stable version according to Vix's version rules. A Git declaration has `alias`, `source = "git"`, `repository`, and a `revision` table containing exactly one `commit`, `tag`, or `branch`. The repository must carry a valid package contract. These fragments show the two accepted shapes; substitute a verified package identity and source before use:

```toml
[[packages]]
alias = "math"
source = "registry"
registry = "vix"
publisher = "publisher"
name = "math-lib"
requirement = { exact = "1.0.0" }
```

```toml
[[packages]]
alias = "git-math-lib"
source = "git"
repository = "https://git.example.org/math-lib.git"
revision = { branch = "main" }
```

A target may then explicitly consume a package export:

```toml
[[targets.package-uses]]
package = "math"
target = "core"
visibility = "private"
```

The package ID, export, and URL in these schema fragments are illustrative; they are not a claim that such a package exists. Choose a published package or a Git repository with a valid `vix.package.toml`, then resolve the requirement before building. See the [Registry trust reference](/docs/toolchain/manifests/registries-toml/) before acquiring Registry packages.

### A project with a Git package

This Unix example uses a local Git repository as the package source. It is independent of the official Registry and does not require Registry trust configuration. The fixed `/tmp/vix-docs-package-example/` directory makes the generated file URL concrete; choose another absolute path if it is already in use, and expect a different URL and commit ID. The complete files before acquisition are:

```text
/tmp/vix-docs-package-example/
├── math-lib/
│   ├── .git/
│   ├── vix.toml
│   ├── vix.package.toml
│   ├── include/math.hpp
│   └── src/math.cpp
└── app/
    ├── vix.toml
    └── src/main.cpp
```

**math-lib/vix.toml**

```toml
format = 1

[project]
name = "math-lib"

[[targets]]
name = "math"
kind = "static"
sources = ["src/math.cpp"]

[targets.includes]
public = ["include"]
```

**math-lib/vix.package.toml**

```toml
format = 1

[package]
source = "git"

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "math"
```

**math-lib/include/math.hpp**

```cpp
#pragma once

int add(int a, int b);
```

**math-lib/src/math.cpp**

```cpp
#include "math.hpp"

int add(int a, int b)
{
    return a + b;
}
```

**app/vix.toml before acquisition**

```toml
format = 1

[project]
name = "app"

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]
```

**app/src/main.cpp**

```cpp
#include "math.hpp"

#include <vix/Print.hpp>

int main()
{
    vix::print(add(2, 3));
    return 0;
}
```

Commit the `math-lib` files to the `main` branch of a local Git repository. From `app/`, acquisition and construction produced this terminal session:

```console
$ vix add file:///tmp/vix-docs-package-example/math-lib
Added math-lib@3606563e69e5cdcf920c98b36cf76b8a6d848e2d
Exports core
Using core in app
$ vix build --quiet
$ vix run --quiet --diagnostics=off
5
```

The commit ID above is the one observed in this example; another commit has a different ID. `vix add` wrote the following complete consumer manifest (its TOML writer chose single quotes and indented child tables):

```toml
format = 1

[project]
name = 'app'

[[packages]]
alias = 'git-math-lib'
repository = 'file:///tmp/vix-docs-package-example/math-lib'
source = 'git'

    [packages.revision]
    branch = 'main'

[[targets]]
kind = 'executable'
name = 'app'
sources = [ 'src/main.cpp' ]

    [[targets.package-uses]]
    package = 'git-math-lib'
    target = 'core'
    visibility = 'private'
```

The generated lockfile for this particular commit was:

**app/vix.lock**

```toml
format = 1
root-requirements-digest = "sha256:6389ad0c461e7f44974c5459d6719d1df6bb15fea7cd6e05406b1e13a50fe6f4"

[[roots]]
alias = "git-math-lib"
declared = { source = "git", repository = "file:///tmp/vix-docs-package-example/math-lib", branch = "main" }
node = "sha256:f8257c8596f3fddd5f9030526cdf7232d79f0ee1952176c558b4fef2782c720f"

[[nodes]]
id = "sha256:f8257c8596f3fddd5f9030526cdf7232d79f0ee1952176c558b4fef2782c720f"
source = "git"
repository = "file:///tmp/vix-docs-package-example/math-lib"
commit = "3606563e69e5cdcf920c98b36cf76b8a6d848e2d"
digest = "sha256:682dda509f3cb4596199133dcbfe002f51c984559c662ce8f2cb7de8f7b6638e"
```

The lockfile fixes the resolved full Git commit and content digest. It changes when the repository URL or selected content changes; see the [lockfile reference](/docs/toolchain/manifests/vix-lock/) for its graph contract. The package's public include root and static target reached `app` through the `core` export. A package URL, even a local one, identifies source content outside the consumer's project root; it is not a project-relative source path. For a team project, use an accessible repository URL and review the generated lockfile before committing it.

Aliases are unique within a project and identify requirements locally; they are not a publisher identity. A package `source` chooses which sibling fields are accepted. `compatible` cannot use a prerelease base. A Git `commit` must be a full 40- or 64-character lowercase hexadecimal object ID. Duplicate aliases, invalid selectors, unknown aliases in `package-uses`, or duplicate alias/export bindings fail validation. Package export existence and content integrity are checked when the resolved package graph is prepared, not merely when TOML is parsed.

## Linking and external libraries

`[targets.uses]` links project-owned libraries to their consumers and propagates supported usage requirements. `[[targets.package-uses]]` brings in selected package exports. `[targets.sdk]` selects installed Vix SDK components and their declared link usage. The native manifest has no format-1 field for an arbitrary system-library name, library search directory, raw linker option, or prebuilt library path. Existing libraries can participate when wrapped in a supported native target or package integration; external CMake projects and `cmake-config` package exports use the compatibility route where required. This is a real limit when migrating a project that depends on custom link scripts or system packages outside the supported abstractions.

The ordinary native engine on the tested Linux x86-64 host required a C++ compiler, linker, archiver, system libraries, and an installed Vix SDK, but no CMake or Ninja. A selected external CMake-config export or an external CMake project requires the relevant external tools. The Vix implementation also has compatibility backend conditions on other hosts; successful TOML parsing does not guarantee the same native engine path everywhere.

## Build configuration and platform limits

Format 1 has no `[build]`, `[profile]`, `[platform]`, conditional source, output-directory, compiler-path, optimization, warning-policy, or free-form compiler/linker option field. Do not insert these tables to imitate another build system. Command options such as `--release`, `--platform`, sanitizer modes, and job count belong to the commands, with mode-specific effects described by [`vix build`](/docs/toolchain/commands/build/) and [`vix run`](/docs/toolchain/commands/run/). On the tested Linux native engine, `vix build --platform aarch64-linux-gnu` was accepted and reported `Up to date` for a host artifact: the public platform value was not forwarded to this planner path. Do not interpret option acceptance as cross-compilation. A true cross build also needs a compiler, linker, libraries, and SDK for the requested target.

## From CMake to a native project

A small CMake project can be expressed with the same source file and a native target when its requirements fit format 1. The external CMake configuration below was separately built and run through Vix; the native manifest below was also built and run after choosing it as the sole project authority.

**main.cpp** is the complete minimal program shown above.

**CMakeLists.txt**

```cmake
cmake_minimum_required(VERSION 3.20)
project(hello LANGUAGES CXX)
add_executable(hello main.cpp)
set_property(TARGET hello PROPERTY CXX_STANDARD 20)
```

**Terminal — external CMake project**

```console
$ vix build --quiet
Compiling hello
Linking hello
$ vix run --quiet --diagnostics=off
Compiling hello
Linking hello
Hello, Vix!
```

The corresponding native project uses this complete `vix.toml` beside the same `main.cpp`:

```toml
format = 1

[project]
name = "hello"

[[targets]]
name = "hello"
kind = "executable"
sources = ["main.cpp"]
```

**Terminal — native project**

```console
$ vix build --quiet
$ vix run --quiet --diagnostics=off
Hello, Vix!
```

The native target has the same source and C++20 default. For a CMake library, the analogous supported concepts are a `static` or `shared` target, explicit `sources`, public `includes`, and target `uses`. There is no automatic conversion of `find_package`, generator expressions, custom commands, arbitrary link flags, or CTest properties. [`vix init`](/docs/toolchain/commands/init/) writes only a starter manifest and does not translate them. If a directory has both `CMakeLists.txt` and `vix.toml`, discovery rejects the ambiguous authority; keep a separate migration copy or choose one configuration before invoking Vix.

## Validation and failures

The parser checks TOML syntax, required keys, types, discriminated source shapes, and unknown keys. Semantic validation checks target kinds, source requirements, visibility, definitions, target edges and cycles, package aliases, test registrations, and path rules. Package graph validation, source existence, compiler execution, and linking can fail later. The public build command wraps these failures with [`error[B0000]`](/docs/diagnostics/B0000/) on the tested CLI; the note identifies the immediate failure, but that generic identity does not itself identify a unique root cause.

These small failing manifests were each run in an isolated directory with an otherwise valid `main.cpp`:

| Change to the minimal manifest | Observed `vix build` note | Correction |
| --- | --- | --- |
| Omit `[project].name` | `required field is missing` | Add a nonempty string name. |
| Write `sources = "main.cpp"` | `expected an array` | Use a string array. |
| Add unknown `[build]` table | `unknown field` | Remove the table; use supported fields and command options. |
| Set `cxx-standard = "c++17"` | `expected c++20 or c++23` | Select an accepted standard. |
| Name a missing source | `native project paths are invalid or missing` | Correct the path or provide the file. |
| Duplicate a target name, or make a target use itself | `native project semantic validation failed` | Give each target a unique name and remove the invalid edge. |

For example, this complete manifest selects a source that is absent from its directory:

```toml
format = 1

[project]
name = "example"

[[targets]]
name = "app"
kind = "executable"
sources = ["absent.cpp"]
```

**Terminal**

```console
$ vix build
error[B0000]: Native build failed
  = note: native project paths are invalid or missing
```

The observed exit status was 2. Add the file or correct the project-relative path. The diagnostic note may be more specific in other commands or revisions; use the reported field and command context rather than treating `B0000` as a missing-file-only code. Invalid package declarations and unavailable acquired content are also build failures, but their correction belongs to the [dependency workflow](/docs/toolchain/dependencies/).

## Field path lookup

These paths follow the TOML table nesting. The links in the first column are stable anchors for individual public fields. Package selections and graph identities belong to the generated `vix.lock`, not to this table.

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required grammar version `1`. |
| <a id="field-packages"></a>[`packages`](#field-packages) | array of tables | Optional root package requirements. |
| <a id="field-packages-alias"></a>[`packages.alias`](#field-packages-alias) | string | Required unique project-local dependency alias. |
| <a id="field-packages-name"></a>[`packages.name`](#field-packages-name) | string | Registry package name; required for Registry source. |
| <a id="field-packages-publisher"></a>[`packages.publisher`](#field-packages-publisher) | string | Registry publisher namespace; required for Registry source. |
| <a id="field-packages-registry"></a>[`packages.registry`](#field-packages-registry) | string | Logical Registry ID; required for Registry source. |
| <a id="field-packages-repository"></a>[`packages.repository`](#field-packages-repository) | string | Git repository locator; required for Git source. |
| <a id="field-packages-requirement"></a>[`packages.requirement`](#field-packages-requirement) | table | Registry version requirement; choose exactly one selector. |
| <a id="field-packages-requirement-compatible"></a>[`packages.requirement.compatible`](#field-packages-requirement-compatible) | version string | Compatible Registry requirement; exclusive with `exact`. |
| <a id="field-packages-requirement-exact"></a>[`packages.requirement.exact`](#field-packages-requirement-exact) | version string | Exact Registry version; exclusive with `compatible`. |
| <a id="field-packages-revision"></a>[`packages.revision`](#field-packages-revision) | table | Git revision selector; choose exactly one selector. |
| <a id="field-packages-revision-branch"></a>[`packages.revision.branch`](#field-packages-revision-branch) | string | Git branch to resolve; exclusive with `tag` and `commit`. |
| <a id="field-packages-revision-commit"></a>[`packages.revision.commit`](#field-packages-revision-commit) | full Git object ID | Exact Git commit; exclusive with `branch` and `tag`. |
| <a id="field-packages-revision-tag"></a>[`packages.revision.tag`](#field-packages-revision-tag) | string | Git tag to resolve; exclusive with `branch` and `commit`. |
| <a id="field-packages-source"></a>[`packages.source`](#field-packages-source) | `registry` or `git` | Required acquisition source; determines valid sibling fields. |
| <a id="field-project"></a>[`project`](#field-project) | table | Required native project description. |
| <a id="field-project-cxx-standard"></a>[`project.cxx-standard`](#field-project-cxx-standard) | `c++20` or `c++23` | Optional project default; native Engine uses C++20 when omitted. |
| <a id="field-project-name"></a>[`project.name`](#field-project-name) | nonempty string | Required project identity. |
| <a id="field-targets"></a>[`targets`](#field-targets) | array of tables | Required target array; `[]` parses but gives Build no target. |
| <a id="field-targets-cxx-standard"></a>[`targets.cxx-standard`](#field-targets-cxx-standard) | `c++20` or `c++23` | Optional per-target override of project language mode. |
| <a id="field-targets-definitions"></a>[`targets.definitions`](#field-targets-definitions) | table | Optional preprocessor definitions by visibility. |
| <a id="field-targets-definitions-interface"></a>[`targets.definitions.interface`](#field-targets-definitions-interface) | array of strings | Consumer-facing definitions; the tested native planner also aggregates them for a compiled declaring target. |
| <a id="field-targets-definitions-private"></a>[`targets.definitions.private`](#field-targets-definitions-private) | array of strings | Definitions for this target only. |
| <a id="field-targets-definitions-public"></a>[`targets.definitions.public`](#field-targets-definitions-public) | array of strings | Definitions for this target and its consumers. |
| <a id="field-targets-includes"></a>[`targets.includes`](#field-targets-includes) | table | Optional include directories by visibility. |
| <a id="field-targets-includes-interface"></a>[`targets.includes.interface`](#field-targets-includes-interface) | array of paths | Consumer-facing include roots; the tested native planner also passes them to a compiled declaring target. |
| <a id="field-targets-includes-private"></a>[`targets.includes.private`](#field-targets-includes-private) | array of paths | Include roots used by this target only. |
| <a id="field-targets-includes-public"></a>[`targets.includes.public`](#field-targets-includes-public) | array of paths | Include roots used here and propagated to consumers. |
| <a id="field-targets-kind"></a>[`targets.kind`](#field-targets-kind) | enumerated string | Required `executable`, `static`, `shared`, or `interface`. |
| <a id="field-targets-name"></a>[`targets.name`](#field-targets-name) | nonempty string | Required unique target name. |
| <a id="field-targets-package-uses"></a>[`targets.package-uses`](#field-targets-package-uses) | array of tables | Optional bindings from package alias to exported package target. |
| <a id="field-targets-package-uses-package"></a>[`targets.package-uses.package`](#field-targets-package-uses-package) | string | Required alias of a declared package. |
| <a id="field-targets-package-uses-target"></a>[`targets.package-uses.target`](#field-targets-package-uses-target) | string | Required export name in that package. |
| <a id="field-targets-package-uses-visibility"></a>[`targets.package-uses.visibility`](#field-targets-package-uses-visibility) | enumerated string | Required visibility of this package use. |
| <a id="field-targets-sdk"></a>[`targets.sdk`](#field-targets-sdk) | table | Optional built-in SDK component requirements. |
| <a id="field-targets-sdk-private"></a>[`targets.sdk.private`](#field-targets-sdk-private) | array of strings | SDK components needed by this target only. |
| <a id="field-targets-sdk-public"></a>[`targets.sdk.public`](#field-targets-sdk-public) | array of strings | SDK components propagated to consumers. |
| <a id="field-targets-sources"></a>[`targets.sources`](#field-targets-sources) | array of paths | Project-owned translation units; compiled target kinds require sources. |
| <a id="field-targets-uses"></a>[`targets.uses`](#field-targets-uses) | table | Optional names of other project targets by visibility. |
| <a id="field-targets-uses-interface"></a>[`targets.uses.interface`](#field-targets-uses-interface) | array of strings | Consumer-facing target uses; the tested native planner also aggregates direct uses for a compiled declaring target. |
| <a id="field-targets-uses-private"></a>[`targets.uses.private`](#field-targets-uses-private) | array of strings | Target requirements used here only. |
| <a id="field-targets-uses-public"></a>[`targets.uses.public`](#field-targets-uses-public) | array of strings | Target requirements used here and propagated. |
| <a id="field-tests"></a>[`tests`](#field-tests) | array of tables | Optional registered test cases. |
| <a id="field-tests-name"></a>[`tests.name`](#field-tests-name) | nonempty string | Required test identity used by filtering and reports. |
| <a id="field-tests-target"></a>[`tests.target`](#field-tests-target) | string | Required name of an executable target to run as a test. |

## Source code

- [TomlParser.cpp — format-1 grammar and strict field parsing](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [Validation.cpp — native project and path constraints](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Validation.cpp)
- [ProjectDiscovery.cpp — native and external project discovery](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/ProjectDiscovery.cpp)
- [NativeBuildPlanner.cpp — compiler, archive, and linker planning](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeBuildPlanner.cpp)
- [NativeDevelopmentRuntime.cpp — backend choice, package preparation, and test execution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Related documentation

- [Project and package files](/docs/toolchain/manifests/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Build system](/docs/toolchain/build-system/)
- [`vix new`](/docs/toolchain/commands/new/)
- [`vix init`](/docs/toolchain/commands/init/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix test`](/docs/toolchain/commands/test/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Diagnostics](/docs/diagnostics/)
