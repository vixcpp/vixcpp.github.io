# `vix fmt`

`vix fmt [file|directory] [options]` formats selected C++ sources and headers. Vix discovers inputs and applies guarded file updates; it invokes an installed `clang-format` 18.x backend for the formatting decisions. It does not compile the source, sort includes, or change project configuration. Use `--check` to inspect differences without writing.

The audited CLI source is revision `076a8be52e91219d7ed5425770acf73f28750440`, Vix `3.0.0-dev`. Local examples used `vix 3.0.0-dev.127227c` and Ubuntu clang-format 18.1.3 on Linux x86-64.

## Command help

`vix help fmt` and `vix fmt --help` print:

```text
Usage:
  vix fmt [file|directory] [options]

Format owned C++ sources, or select a file or directory explicitly.
Uses clang-format 18.x without changing include order or project configuration.

Options:
  -d, --dir <path>  Resolve the project and relative selection here
  --check           Report formatting differences without writing
  --verbose         Show backend version and each file result
  -q, --quiet       Hide progress and summaries, not failures
  -h, --help        Show this help

Examples:
  vix fmt
  vix fmt main.cpp
  vix fmt src/ --check

Exit status: 0 success, 1 check differences, 2 operational or partial failure.
```

## Format one file

The deliberately unformatted input below is the exception to the ordinary C++ style used in these docs.

**main.cpp — before**

```cpp
#include <vix/Print.hpp>
int main(){vix::print("Hello");return 0;}
```

Running `--check` in an isolated directory left the bytes unchanged and returned status 1:

```console
$ vix fmt main.cpp --check
Requires formatting: "/tmp/vix-command-docs-1unoqiy_/fmt/main.cpp"
0 formatted, 0 unchanged, 1 require formatting, 0 failed
```

Formatting the same file returned 0:

```console
$ vix fmt main.cpp
1 formatted, 0 unchanged, 0 require formatting, 0 failed
```

**main.cpp — exact formatter output**

```cpp
#include <vix/Print.hpp>
int main()
{
  vix::print("Hello");
  return 0;
}
```

This is the backend's actual output. Its default indentation in this invocation is two spaces. The command does not insert a blank line after the include. It is a formatter, not a validator of the documentation's four-space editorial convention. A second check returned 0:

```console
$ vix fmt main.cpp --check
0 formatted, 1 unchanged, 0 require formatting, 0 failed
```

`--check` leaves source bytes and modification times intact in the audited regression test. An unchanged normal formatting run likewise does not need to replace the file. Formatting in place changes the selected file, so inspect the selection when using it on an unfamiliar tree.

## Selecting inputs

An explicit operand selects one existing C++ source/header file or recursively scans a directory. Only one operand is accepted. Recognized suffixes are `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hh`, `.hxx`, `.h`, `.ipp`, `.inl`, `.ixx`, and `.cppm`. Other files are not formatting inputs. `-d` or `--dir` changes the base used to resolve a relative operand and to discover a project.

Without an operand, Vix must establish project ownership. In a native `vix.toml` project it formats declared target sources and headers under declared local include paths, not every nearby source file. For an external CMake project, it uses owned filesystem sources and available CMake File API information without configuring a project solely for formatting. If ownership is ambiguous or a native manifest is invalid, select a file or directory explicitly after resolving the issue. A project with no eligible inputs reports zero counts and can succeed without starting clang-format.

Recursive discovery skips build output, `.vix`, version-control directories, generated/vendor/external/dependency directories, and similar excluded roots. It refuses symbolic links in selections and has finite file-count, depth, and metadata limits. These restrictions avoid following a surprising path or scanning an unbounded tree; they are not a general filesystem sandbox.

In a native project, this manifest declared only `main.cpp`:

```toml
format = 1
[project]
name = "fmt-guide"
[[targets]]
name = "app"
kind = "executable"
sources = ["main.cpp"]
```

Both `main.cpp` and an undeclared `other.cpp` initially contained unformatted one-line functions. The observed project selection formatted one file, leaving `other.cpp` unchanged. Explicit directory selection then found the second file:

```console
$ vix fmt
1 formatted, 0 unchanged, 0 require formatting, 0 failed
$ vix fmt . --check
Requires formatting: "/tmp/vix-fmt-project-p49fwzpa/other.cpp"
0 formatted, 1 unchanged, 1 require formatting, 0 failed
```

The second command returned 1. This distinction matters when a project contains temporary or undeclared sources: the implicit native selection follows manifest ownership, while an explicit directory operand scans eligible files under that directory.

## Formatting policy and backend

When no `.clang-format` or `_clang-format` configuration is found in the file's ancestry, Vix uses a built-in policy based on LLVM with Allman braces, two-space indentation, and a 100-column limit. When a configuration exists, Vix inherits it, then enforces its own restrictions, including preserving include and using-declaration order. The implementation uses clang-format replacement output, verifies that the input did not change while processing, and commits a changed file through its guarded storage path. A custom configuration is still subject to the forced Vix policy fields.

`clang-format` must be discoverable as an executable and report version 18.x. Vix does not install it. A missing or mismatched backend is an operational error when formatting inputs require it. Invalid C++ may still be changed by a formatter; formatting does not prove that a file compiles.

## Public options

| Option | Effect |
|---|---|
| [`[file|directory]`](#selecting-inputs) | Select one path explicitly. |
| [`-d, --dir <path>`](#project-base) | Resolve the project and relative operand here. |
| [`--check`](#check-only-mode) | Compare without writing. |
| [`--verbose`](#output-controls) | Show backend version and each file result. |
| [`-q, --quiet`](#output-controls) | Hide ordinary progress and summaries. |
| [`-h, --help`](#command-help) | Print help. |

### Project base

`-d path`, `--dir path`, and `--dir=path` require an existing directory. Repeating the option or omitting its value is an argument error. The option does not change the shell's directory.

### Check-only mode

`--check` reports files needing changes and returns 1 if there are any; it does not write them. Successful comparisons return 0. A failed file inspection or formatter invocation returns 2 even if other files could be checked.

### Output controls

`--verbose` prints the backend version and each file's result. `--quiet` or `-q` hides progress and summaries, but failures remain visible. These options cannot be combined.

## Failures and exit status

The command returns 0 for a completed format or clean check, 1 for differences found in check mode, and 2 for invalid arguments or operational/partial failure. A missing selected file produced this captured status-2 diagnostic:

```console
$ vix fmt missing.cpp
error[T0000]: Formatting unavailable
  = note: Select an existing C++ source, header or directory
```

[`error[T0000]`](/docs/diagnostics/T0000/) identifies a Toolchain operation failure; the note gives the specific selection problem. A read-only or concurrently changed file can also prevent a safe update. An update may have completed for earlier files before a later one fails, so a multi-file invocation is not transactional. No CMake or Ninja is needed to format an explicitly selected file; clang-format 18.x is required when there are eligible files.

## Source code

- [FmtCommand.cpp — public options, backend invocation, and reporting](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/FmtCommand.cpp)
- [FormatFiles.cpp — input discovery and style policy](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/fmt/FormatFiles.cpp)
- [FormatStorage.cpp — guarded file snapshots and updates](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/fmt/FormatStorage.cpp)

## Related documentation

- [`vix build`](/docs/toolchain/commands/build/)
- [`vix test`](/docs/toolchain/commands/test/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [Diagnostics](/docs/diagnostics/)
