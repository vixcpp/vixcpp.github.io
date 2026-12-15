# `vix test`

`vix test [filter] [options]` builds and executes tests registered by a project. For a native project, `[[tests]]` entries in `vix.toml` name executable targets; Vix builds the selected targets, runs their artifacts from the project root, and reports each observed process result. The command does not define a C++ assertion framework: a test executable succeeds by returning 0. An optional filter is a literal, case-sensitive substring of the registered test name.

The audited CLI source is revision `076a8be52e91219d7ed5425770acf73f28750440`, Vix `3.0.0-dev`. Local sessions used the separately installed `vix 3.0.0-dev.127227c` on Linux x86-64.

## Command help

Both `vix help test` and `vix test --help` print:

```text
Usage:
  vix test [filter] [options]

Run project tests, optionally matching a test-name filter.

Arguments:
  [filter]                  Literal, case-sensitive test-name substring

Options:
  -d, --dir <path>          Project root
  --list                    List tests without running them
  -w, --watch               Run tests again when project files change
  --fail-fast               Stop after the first failure
  --verbose                 Show additional output
  -q, --quiet               Reduce command output

Diagnostics:
  Recommended diagnostics are enabled by default for native development tests.
  --san                     ASan + UBSan
  --asan                    Detect memory-safety errors
  --ubsan                   Detect undefined behavior
  --tsan                    Detect data races
  --diagnostics=off         Disable automatic diagnostics

Advanced:
  --ctest <args...>         Forward remaining arguments to CTest (external CMake only)
  -h, --help                Show this help

Examples:
  vix test
  vix test --list
  vix test network -d examples/project
  vix test --ctest -L integration
```

The audited source's help adds a Windows sanitizer restriction line that is absent from the installed CLI's help. The local examples do not validate Windows behavior.

## Register and run native tests

This project has two executable targets and two registered tests. Native projects use the Vix build engine; CMake and Ninja are not required for these targets. The installed C++ toolchain and Vix SDK are still required.

**vix.toml**

```toml
format = 1
[project]
name = "test-guide"

[[targets]]
name = "passing"
kind = "executable"
sources = ["passing.cpp"]

[[targets]]
name = "failing"
kind = "executable"
sources = ["failing.cpp"]

[[tests]]
name = "passing.case"
target = "passing"

[[tests]]
name = "failing.case"
target = "failing"
```

**passing.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("pass output") ? 0 : 1;
}
```

**failing.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("failure output");
    return 3;
}
```

Listing reads registration without running either program. The observed terminal output was:

```console
$ vix test --list
passing.case
failing.case
```

Select by a literal name substring. The successful test's stdout is normally withheld; `--verbose` can expose successful test details. This was the captured stdout, with build progress on stderr:

```console
$ vix test passing --diagnostics=off
Testing test-guide
    passing.case ... ok
Finished 1 passed, 0 failed
```

A nonzero exit fails that registered test. The failed process's captured stdout is shown once. This command exited 1:

```console
$ vix test failing --diagnostics=off
Testing test-guide
    failing.case ... FAILED (exit 3)
failure output
Finished 0 passed, 1 failed
```

Running all tests in this project produced status 1:

```console
$ vix test --diagnostics=off
Testing test-guide
    passing.case ... ok
    failing.case ... FAILED (exit 3)
failure output
Finished 1 passed, 1 failed
```

The implementation builds each selected target once, then schedules test executions. Without `--fail-fast`, independent native tests may run concurrently; output is reported in registration order after observation. `--fail-fast` constrains execution to one job and stops scheduling after a failure. There is no public `-j` option for native `vix test`. Registered tests run from the project root, including when `--dir` selected that root from elsewhere. The public interface does not forward arbitrary per-test arguments or environment overrides; encode necessary behavior in the test executable or project configuration.

## Empty selections and failed construction

On the same project, an unmatched filter returned 0 and printed:

```console
$ vix test absent --diagnostics=off
No tests matched the selected filter.
```

Removing both `[[tests]]` entries while retaining a valid target returned 0:

```console
$ vix test --diagnostics=off
No tests registered.
```

Neither output claims that a test passed. For a compilation failure, replacing `failing.cpp` with this formatted source:

```cpp
#include "absent.hpp"

int main()
{
    return 0;
}
```

produced status 2 and the following captured stderr. The source location points to line 1 of the displayed file:

```console
$ vix test failing --diagnostics=off
Compiling failing 0.01s
error[C1001]: absent.hpp: No such file or directory
  --> failing.cpp:1:10
  |
1 | #include "absent.hpp"
  |          ^~~~~~~~~~~~
  = help: Check the reported header path and configured include directories.
```

The compiler failure is [`error[C1001]`](/docs/diagnostics/C1001/). No test executable was run in that case. An unknown public option, such as `--jobs`, returned status 2 with [`error[A0000]`](/docs/diagnostics/A0000/); it is an argument failure, not a failed test. A nonzero test exit does not by itself establish a sanitizer finding or a Vix defect.

A separate controlled test called `std::abort()`. This is an intentionally failing runtime example:

**vix.toml**

```toml
format = 1
[project]
name = "runtime-guide"
[[targets]]
name = "check"
kind = "executable"
sources = ["main.cpp"]
[[tests]]
name = "aborts"
target = "check"
```

**main.cpp**

```cpp
#include <cstdlib>

int main()
{
    std::abort();
}
```

The captured stdout was:

```console
$ vix test --diagnostics=off
Testing runtime-guide
    aborts ... FAILED (signal 6)
Finished 0 passed, 1 failed
```

The command returned 1. This observed signal identifies abnormal termination on the tested Linux host; it is different from the ordinary `return 3` failure above. The native test summary did not assign a specialized diagnostic identifier to this case.

## Watch mode and external CMake

`-w` or `--watch` first runs the selected tests, then repeats after relevant source, header, manifest, lockfile, or CMake configuration changes. It ignores build outputs, version-control directories, and other excluded roots. It stops on Ctrl+C; the last test result determines the returned status in the audited watch loop. A filesystem change can arrive while another change is still being written, so watch mode does not promise a coherent multi-file snapshot.

In another native project, this registered test initially returned 0:

**vix.toml**

```toml
format = 1
[project]
name = "watch-guide"
[[targets]]
name = "check"
kind = "executable"
sources = ["main.cpp"]
[[tests]]
name = "check"
target = "check"
```

**main.cpp — initial**

```cpp
int main()
{
    return 0;
}
```

After the first summary, `return 0;` was changed to `return 1;` and saved. SIGINT stopped the watcher. Captured stdout was:

```console
$ vix test --watch --diagnostics=off
Watching test inputs. Press Ctrl+C to stop.
Testing watch-guide
    check ... ok
Finished 1 passed, 0 failed
Re-running tests
Testing watch-guide
    check ... FAILED (exit 1)
Finished 0 passed, 1 failed

Stopped test watch mode.
```

That session exited 1, matching the last test result. Compilation and test progress were on stderr. The displayed source change was made only after the first summary appeared; this observation does not imply a fixed rebuild latency.

For an external CMake project, Vix configures/builds through its CMake compatibility path and executes registered CTest tests. This route needs CMake, a generator, and the project's compiler and dependencies. In a minimal local CMake project with `enable_testing()` and one `add_test`, `vix test --quiet` returned 0 and reported `100% tests passed, 0 tests failed out of 1`. `vix test --ctest -N` listed `Test #1: simple` without running it. The terminal `--ctest` group forwards subsequent arguments to CTest; it cannot be combined with the Vix filter, `--list`, `--watch`, `--fail-fast`, or diagnostic mode requests. It is rejected for native projects. A directory containing both `vix.toml` and `CMakeLists.txt` is rejected as ambiguous.

The external project used the following complete configuration and source:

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

It does not declare a Vix SDK dependency, so this external source uses the C++ library for output.

The first execution returned 0. This selected terminal output omits the machine-specific build-directory lines printed by CTest:

```console
$ vix test --quiet
Compiling app
Linking app
    Start 1: simple
1/1 Test #1: simple ...........................   Passed    0.00 sec

100% tests passed, 0 tests failed out of 1

Total Test time (real) =   0.00 sec
```

After configuration, `vix test --ctest -N` returned 0 and listed `Test #1: simple` and `Total Tests: 1` without running it. The CMake route reports CTest output and status, not the native Vix test summary. Internal build-directory names are not public artifact paths.

## Testing libraries and the executable contract

A native `[[tests]]` entry names one executable target. Vix builds it, runs it from the project root, captures its output, and treats exit status 0 as success. Assertions and individual test cases belong to the C++ test program or its chosen library. Vix reports **one registered executable**, even if GoogleTest, Catch2, or doctest reports several cases inside it. The native command's positional filter selects registered Vix names, not individual framework cases; it does not forward a framework's filter flags. Run the built executable directly when you need its library-specific command-line interface.

The following examples use the same small header. Each framework source was tested both with the expected value `5` and with an intentionally incorrect expected value `6`. The upstream library sources were placed under each isolated project's `vendor/` directory; they are not part of Vix Standard or an invented Registry package.

**math.hpp**

```cpp
#pragma once

inline int add(int a, int b)
{
    return a + b;
}
```

### Without a testing library

**test_math.cpp**

```cpp
#include "math.hpp"

int main()
{
    if (add(2, 3) != 5)
    {
        return 1;
    }

    return 0;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Changing `5` to `6` in the condition produced `math.addition ... FAILED (exit 1)` and `Finished 0 passed, 1 failed`. A process status is sufficient for this model. Standard C++ `assert` can also terminate a failing test in a development build, but it is disabled when `NDEBUG` is defined; an explicit check and nonzero return remains active in that configuration.

### GoogleTest

The verified example used [GoogleTest 1.14.0](https://github.com/google/googletest/tree/v1.14.0), with the upstream `googletest/` source tree copied into `vendor/googletest/`. Vix compiled `gtest-all.cc` and `gtest_main.cc` as project sources. The latter supplies `main()`; the test file does not define another entry point.

**test_math.cpp**

```cpp
#include "math.hpp"
#include <gtest/gtest.h>

TEST(Math, Addition)
{
    EXPECT_EQ(5, add(2, 3));
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = [
    "test_math.cpp",
    "vendor/googletest/src/gtest-all.cc",
    "vendor/googletest/src/gtest_main.cc",
]

[targets.includes]
private = ["vendor/googletest/include", "vendor/googletest"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Changing `EXPECT_EQ(5, ...)` to `EXPECT_EQ(6, ...)` made GoogleTest report `Math.Addition` as failed. Vix then reported `math.addition ... FAILED (exit 1)` and status 1. GoogleTest's own case names and assertion details appeared in the failed executable's captured output; Vix did not register `Math.Addition` as a second test. This integration compiles vendored upstream sources as a native target; it does not claim that Vix directly consumes GoogleTest's CMake target or a Registry package.

### Catch2

The verified [Catch2 v3.4.0](https://github.com/catchorg/Catch2/tree/v3.4.0) example used its upstream `extras/catch_amalgamated.hpp` and `extras/catch_amalgamated.cpp` in `vendor/`. The amalgamated source supplies `main()` by default. Do not add another `main()` unless you build it with Catch2's custom-main configuration.

**test_math.cpp**

```cpp
#include "math.hpp"
#include "catch_amalgamated.hpp"

TEST_CASE("addition")
{
    REQUIRE(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp", "vendor/catch_amalgamated.cpp"]

[targets.includes]
private = ["vendor"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

With `REQUIRE(add(2, 3) == 6)`, Catch2 reported one failed assertion and the executable exited 1; Vix reported one failed registered test. The library's random seed and source coordinates vary between runs, so they are not part of Vix's result contract.

### doctest

The verified [doctest 2.4.12](https://github.com/doctest/doctest/tree/v2.4.12) example placed its single upstream `doctest.h` in `vendor/`. `DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN` supplies the entry point in this one translation unit.

**test_math.cpp**

```cpp
#define DOCTEST_CONFIG_IMPLEMENT_WITH_MAIN
#include "doctest.h"
#include "math.hpp"

TEST_CASE("addition")
{
    CHECK(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[targets.includes]
private = ["vendor"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

With the expected value changed to `6`, doctest printed its failed case and assertion summary; the executable exited 1 and Vix reported one failed registered test. No special doctest option or Vix assertion API was needed.

### Boost.Test

The header-only entry point `<boost/test/included/unit_test.hpp>` from installed Boost headers was also tested with a native target:

**test_math.cpp**

```cpp
#define BOOST_TEST_MODULE Addition
#include <boost/test/included/unit_test.hpp>
#include "math.hpp"

BOOST_AUTO_TEST_CASE(addition)
{
    BOOST_TEST(add(2, 3) == 5);
}
```

**vix.toml**

```toml
format = 1

[project]
name = "framework-check"
cxx-standard = "c++20"

[[targets]]
name = "math_test"
kind = "executable"
sources = ["test_math.cpp"]

[[tests]]
name = "math.addition"
target = "math_test"
```

```console
$ vix test --diagnostics=off
Testing framework-check
    math.addition ... ok
Finished 1 passed, 0 failed
```

Changing the expected value to `6` made Boost.Test return 201 and Vix report `math.addition ... FAILED (exit 201)`. This form depends on Boost headers being discoverable by the C++ compiler. The command does not acquire Boost automatically. For a portable project, provide that dependency through a supported package or vendored include path and declare its use in `vix.toml`.

### Integration models

| Test code | Dependency and entry point | Vix registration | Observed result granularity |
| --- | --- | --- | --- |
| Ordinary C++ | No testing library; explicit `main()` | `[[tests]]` names its executable | One process status |
| GoogleTest 1.14.0 | Vendored upstream source and `gtest_main.cc` | Same native target model | One Vix result; GoogleTest reports its cases |
| Catch2 v3.4.0 | Vendored amalgamated source supplies `main()` | Same native target model | One Vix result; Catch2 reports its cases |
| doctest 2.4.12 | Vendored header and implementation macro | Same native target model | One Vix result; doctest reports its cases |
| Boost.Test | Installed headers with included entry point | Same native target model | One Vix result; Boost.Test reports its cases |
| External CMake and CTest | Existing CMake project registers `add_test()` | CTest, not native `[[tests]]` | CTest's own tests and result |

Native tests can use Vix's diagnostic instrumentation. Whether a third-party library's own build and runtime are compatible with a selected sanitizer remains a toolchain and library concern. The `--ctest` argument group belongs only to the external CMake route; it does not forward GoogleTest, Catch2, or doctest flags to native test executables.

## Public options

| Option | Effect |
|---|---|
| [`[filter]`](#test-selection) | Select names containing a literal substring. |
| [`-d, --dir <path>`](#project-selection) | Select the project root. |
| [`--list`](#test-selection) | Print names without executing tests. |
| [`-w, --watch`](#watch-mode-and-external-cmake) | Repeat after relevant changes. |
| [`--fail-fast`](#failure-control) | Stop after the first failed native test. |
| [`--verbose`, `-q, --quiet`](#output-control) | Change Toolchain presentation. |
| [`--san, --asan, --ubsan, --tsan`](#diagnostic-modes) | Select instrumentation. |
| [`--diagnostics=off`](#diagnostic-modes) | Disable automatic diagnostics. |
| [`--ctest <args...>`](#watch-mode-and-external-cmake) | Forward arguments to external CTest. |
| [`-h, --help`](#command-help) | Print command help. |

### Test selection

One positional filter is accepted. It is a literal, case-sensitive substring of the registered test name, not a regular expression. `--list` prints selected names without constructing or executing their targets. An unmatched selection succeeds but prints a distinct message when execution was requested.

### Project selection

`-d path`, `--dir path`, and `--dir=path` select the project root. A missing value is an argument error. Project authority comes from either `vix.toml` or an external `CMakeLists.txt`.

### Failure control

`--fail-fast` stops after the first failure and uses one test job. Without it, Vix attempts all selected tests unless construction or orchestration fails. This affects execution scheduling, not the success criterion of each test.

### Output control

`--verbose` shows additional build and test evidence. `--quiet` or `-q` reduces Vix progress and summaries; it does not turn a failed test into success. They cannot be combined. Failed test output remains available for diagnosis.

### Diagnostic modes

Native development tests use recommended instrumentation by default. `--san`, `--asan`, `--ubsan`, and `--tsan` select explicit modes; `--diagnostics=off` disables automatic selection. Requests are mutually exclusive. Automatic sanitizers are off on Windows, while explicit modes need a suitable GCC or Clang toolchain. Vix-managed diagnostic modes are unavailable for arbitrary external CMake projects; configure those projects themselves.

## Exit status and limits

Native tests build their registered targets before execution. If a locked package is rejected during preparation, test executables do not run; this is a setup or build failure, not a failed assertion. The same authenticated [Registry revocation policy](/docs/toolchain/registry/) applies to native test dependencies as to [`vix build`](/docs/toolchain/commands/build/). A cached object or existing lockfile does not override a known revocation. External CMake projects follow their own dependency acquisition rules.

Native test execution returns 0 when selected tests succeed, 1 when at least one observed test fails, 2 for argument, configuration, compilation, or orchestration failure, and 130 for user cancellation in the audited path. A test program returning 130 is still a failed test, not proof of cancellation. Test output may be retained in memory for reporting; very large output or incomplete observation can cause an orchestration failure. Ordering and parallelism are implementation and environment dependent. A timed-out or sanitizer-failing process is judged by observed completion and status; `vix test` does not infer the exact root cause from a nonzero exit alone.

## Source code

- [TestsCommand.cpp — dispatch, reporting, watch mode, and CTest bridge](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp)
- [TestsFlow.cpp — public option and filter parsing](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/tests/TestsFlow.cpp)
- [NativeDevelopmentRuntime.cpp — native test construction and execution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp)

## Related documentation

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix dev`](/docs/toolchain/commands/dev/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
- [Standard input and output](/docs/standard/input-output/)
