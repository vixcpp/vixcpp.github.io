# `vix plugin`

`vix plugin` manages commands supplied by installed executable plugins. The current installer acquires a Git repository, checks its [plugin manifest](/docs/toolchain/manifests/vix-plugin-toml/) and native project, builds one executable in Release mode, and records that executable as a command for the current user. Invoking the command launches a separate process. The plugin is not loaded into the Vix CLI or given private CLI APIs.

This page was checked against Vix checkout `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` and CLI source `076a8be52e91219d7ed5425770acf73f28750440`. The installed test executable reported `vix 3.0.0-dev.127227c`, a different development revision. Terminal sessions ran on Linux x86-64 with that executable and isolated user data directories.

## Command help

`vix help plugin` and `vix plugin --help` produced the same help:

```console
$ vix plugin --help
Usage:
  vix plugin install <git-url> [--branch <name> | --tag <name> | --commit <full-id>]
  vix plugin update <name>
  vix plugin remove <name>
  vix plugin list

Install explicitly selected native executables from trusted source. Builds execute as your user.
```

The four public management operations are [install](#install), [update](#update), [remove](#remove), and [list](#list). `--help` and `-h` are accepted after `plugin`. Individual operations have no separate help options. No `create`, `search`, `enable`, `disable`, or `info` operation is exposed.

## Plugin model

The installation path is a Git repository containing a native [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and a root [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/). Installation selects an exact Git commit, validates source and manifests, resolves and installs the dependency closure, builds the declared executable, checks its runtime library closure, and records an activation. Later `vix <plugin-name>` calls verify the active executable's digest and launch it as a child process.

`vix plugin install` uses the native Vix build engine. Runtime closure inspection additionally invokes CMake's native dependency inspection tools. Plugin installation therefore currently needs CMake, even though ordinary [native Vix builds](/docs/toolchain/commands/build/) do not require CMake or Ninja. The build also needs a compatible C++ compiler, linker, SDK, and system libraries. The installer rejects a non-system shared-library runtime dependency instead of staging arbitrary shared libraries.

A plugin *developed with Vix* is an ordinary native executable project. A plugin *managed by Vix* is the installed and recorded executable. A [package dependency](/docs/toolchain/dependencies/) acquired through `vix add` is a different contract; adding a library does not register a CLI command. The managed installer accepts Git source, not a raw executable, local directory operand, or Registry package identifier. A `file://` Git URL was used for the isolated examples below; HTTPS Git URLs follow the same public selector grammar.

The executable runs with the invoking user's operating-system permissions. Vix does not sandbox its filesystem or network access. Source and executable digests identify bytes accepted and launched; they do not certify code safety.

## Create and install a plugin

This complete local Git fixture defines one native executable. The public command name, `hello`, differs from the native target name, `hello_exe`.

```text
hello-source/
├── src/
│   └── main.cpp
├── vix.toml
└── vix.plugin.toml
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello from a Vix plugin!") ? 0 : 1;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "hello-plugin"

[[targets]]
name = "hello_exe"
kind = "executable"
sources = ["src/main.cpp"]
```

**vix.plugin.toml**

```toml
format = 1
name = "hello"
target = "hello_exe"
```

The source was committed on the fixture's `main` branch. The local Git URL is redacted in the transcript; the commit identifies only this example. Dependency messages went to stdout; compilation progress went to stderr. The transcript presents both streams in command order.

```console
$ vix plugin install [local Git URL]
Up to date 0 changed, 0 unchanged
nothing to install
Compiling hello_exe...
Compiling hello_exe 0.73s
Linking hello_exe 0.08s
Installed hello at ce244fced6f53bb66faa717bb51794e005a9ac2d
$ vix plugin list
hello ce244fced6f53bb66faa717bb51794e005a9ac2d
$ vix hello
Hello from a Vix plugin!
```

The recorded Git commit selects source. The separate executable digest protects the installed artifact at dispatch. A plugin using Vix Standard still needs any compatible runtime facilities implied by its build; the installer checks its resulting dynamic library closure on the installation host.

### Plugin manifest

| Field | Required value and effect |
| --- | --- |
| [`format`](/docs/toolchain/manifests/vix-plugin-toml/#field-format) | Integer `1`, the current manifest grammar. |
| [`name`](/docs/toolchain/manifests/vix-plugin-toml/#field-name) | Public command name. Starts with a lowercase ASCII letter; remaining characters are lowercase letters, digits, or hyphens; at most 48 characters. Built-in and reserved names are rejected. |
| [`target`](/docs/toolchain/manifests/vix-plugin-toml/#field-target) | Name of an executable target in the same repository's native `vix.toml`. |

The parser rejects unknown fields and wrong types. The native project manifest controls sources, compiler settings, and dependencies. `vix.package.toml` is not required for the minimal plugin; if present, the managed installer requires a native Vix package integration. Shared native targets and non-system runtime shared libraries are unsupported in this path. This manifest has no plugin version range, permissions, multiple commands, or entry-point script field.

### Command precedence

Native commands such as `build` and `run` take precedence; reserved names are rejected during installation. A direct `.cpp` invocation uses [direct source execution](/docs/toolchain/commands/run/) before plugin lookup. Only names in the managed catalog are recognized. Vix does not search arbitrary executables on `PATH` as plugins.

An existing name can be reinstalled from the same repository. A different repository cannot silently take ownership. The target name may differ from the command name, but it must name an executable.

## Execute a plugin

The CLI passes tokens after the plugin name to the child without interpreting plugin-defined options. The plugin determines their meaning. A simple argument-printing revision of the fixture uses [`vix::args()`](/docs/standard/arguments/) and [`vix::print()`](/docs/standard/input-output/):

**src/main.cpp**

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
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

After committing this source and running `vix plugin update hello`, the following session verified spaces, an empty argument, option-like strings, and the literal separator. Quotes are interpreted by the shell.

```console
$ vix hello one "two words" "" --quiet -- last
one
two words

--quiet
--
last
$ vix --quiet hello --verbose
--verbose
```

Global options before the plugin name are handled by Vix. The `--verbose` after `hello` above belongs to the plugin, as do `--quiet`, `--help`, and `--` after that boundary. A plugin may implement its own help and option parser; Vix does not supply one to its executable.

### Help

`vix help <installed-name>` reads managed metadata and reports the installed revision. It does not execute the plugin. In the original fixture:

```console
$ vix help hello
Installed plugin: hello
Revision: ce244fced6f53bb66faa717bb51794e005a9ac2d
Usage: vix hello <arguments...>
All following arguments belong to the plugin.
$ vix hello --help
Hello from a Vix plugin!
```

The second command launched the simple executable, which ignored `--help`. Plugin authors must implement their own plugin-specific help if they want it.

### Streams, environment, working directory, and status

The manager launches a child with inherited standard input, output, and error streams and forwards interrupts. It does not provide a plugin-specific environment or working-directory override. The child uses the caller's working directory and environment under ordinary operating-system process rules. The shell, not Vix, interprets `>`, `<`, `2>`, and `|`.

This second isolated plugin read one line using [`vix::input()`](/docs/standard/input-output/), printed it using `vix::print()`, and used C stdio for stderr:

**src/main.cpp**

```cpp
#include <cstdio>
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto value = vix::input();

    if (!value)
    {
        std::fputs("input failed\n", stderr);
        return 3;
    }

    return vix::print(value.value()) ? 0 : 1;
}
```

The following commands were tested with the indicated stdin. The invocations returned statuses `0` and `3` respectively; stdout and stderr were captured separately.

```console
$ printf 'sample line\n' | vix echo-value
sample line
$ vix echo-value < /dev/null
input failed
```

The plugin's nonzero status is returned to the shell. Its own stderr message is not a Vix diagnostic. Interactive terminals, redirection, and pipelines use inherited streams. A Vix validation failure instead reports a Vix diagnostic on stderr.

## `install`

```text
vix plugin install <git-url> [--branch <name> | --tag <name> | --commit <full-id>]
```

The URL must be a credential-free Git locator. Only one selector is allowed. With none, Vix discovers the repository's default branch; it records both the selector and exact selected commit. `--branch` follows a branch; `--tag` selects a tag; `--commit` requires a full commit ID. Branches and tags may resolve to different commits later; the recorded commit identifies the installed source bytes. A full commit selector remains fixed. Source symlinks, invalid manifests, reserved names, and an unsupported runtime library closure prevent activation.

The installer resolves and installs dependencies for the plugin's native project. Those packages may need configured and reachable sources. It builds in Release mode and verifies the runtime closure before activating a generation. `vix plugin install` is not an alias of [`vix add`](/docs/toolchain/commands/add/) or [`vix publish`](/docs/toolchain/commands/publish/).

## `list`

`vix plugin list` accepts no operands. It prints one installed name and exact commit per line, ordered by name. An empty catalog prints nothing and exits successfully. It reads local state without contacting Git.

## `update`

`vix plugin update <name>` requires an installed name. It reacquires the recorded repository using its branch, tag, or commit selector, rebuilds, and validates a candidate generation. The new source cannot rename the plugin or change its repository. A pinned full commit does not advance. The fixture's branch update produced:

```console
$ vix plugin update hello
Up to date 0 changed, 0 unchanged
nothing to install
Compiling hello_exe...
Compiling hello_exe 0.83s
Linking hello_exe 0.07s
Installed hello at 81f92f234b4a46504331e7af8bb3fd81bccafade
$ vix plugin list
hello 81f92f234b4a46504331e7af8bb3fd81bccafade
```

An unsuccessful rebuild does not activate the failing generation. The [failure example](#failed-update) verifies this behavior.

## `remove`

`vix plugin remove <name>` removes the activation and retires the manager-owned generation. A running invocation holds a lease, so its generation remains available until it ends. Removal does not edit a project's `vix.toml` or `vix.lock` and cannot undo actions already performed by the plugin. The local fixture produced:

```console
$ vix plugin remove hello
$ vix plugin list
$ vix hello
error[A0000]: unrecognized subcommand "hello"
```

The final invocation returned status `1`. The empty `list` output means no plugin was activated in that catalog. The diagnostic is [`error[A0000]`](/docs/diagnostics/A0000/).

## Storage, compatibility, and distribution

Installations are scoped to the current user's data directory, not the current Vix project. On POSIX the manager uses `$XDG_DATA_HOME/vix/plugins` or `$HOME/.local/share/vix/plugins`; on Windows it uses `%LOCALAPPDATA%/vix/plugins`. These are implementation storage paths, not an authoring API. The manager owns its records and generations, uses a catalog mutation lock and recovery journal, and checks executable digest and host identity before dispatch. Do not edit its records manually.

Records include the source repository, selector, exact commit, source digest, dependency lock, native target, Release configuration, host, executable digest, and inspected system runtime libraries. One active generation is selected per name. The implementation does not offer multiple selectable versions for one command or a plugin SDK ABI. An executable may depend on its own operating system, architecture, SDK, interpreter, or system runtime conditions. Installation on one host does not certify another host.

The public managed source is Git. The [official Vix Registry](https://registry.vixcpp.com/) and [`vix publish`](/docs/toolchain/commands/publish/) handle packages, but this CLI cannot install a managed plugin by Registry identifier. Developers can distribute plugin source repositories independently. Although an executable from another language can implement a command-line process, the public installer specifically requires a native Vix project and executable target; installing a raw script or binary is not supported.

## Failure behavior and diagnostics

Management argument errors use [`error[A0000]`](/docs/diagnostics/A0000/); manager, acquisition, catalog, and validation errors commonly use [`error[P0000]`](/docs/diagnostics/P0000/). Compiler errors can retain their own code, such as [`error[C1002]`](/docs/diagnostics/C1002/) for an undeclared identifier. These categories do not imply that every plugin failure has a specialized code.

The installed CLI rejected conflicting selectors and a missing managed name in isolated tests:

```console
$ vix plugin install [local Git URL] --tag v1 --branch main
error[A0000]: Expected a credential-free Git URL and one optional branch, tag or full commit selector
$ vix plugin update missing
error[P0000]: Plugin is not installed
```

Both commands returned status `2`. Supply one selector or an installed name respectively. A plain local path was also rejected: the public operand must be a Git URL.

### Failed update

The second fixture changed its source to an undeclared identifier on line 5:

**src/main.cpp — intentionally invalid**

```cpp
#include <vix/Print.hpp>

int main()
{
    return missing_symbol;
}
```

After committing that source, the update failed. The managed generation root is redacted in this selected diagnostic output; it is an implementation detail:

```console
$ vix plugin update echo-value
Up to date 0 changed, 0 unchanged
nothing to install
Compiling echo_value...
Compiling echo_value 0.69s
error[C1002]: ‘missing_symbol’ was not declared in this scope
  --> [managed source path]/src/main.cpp:5:12
  |
5 |     return missing_symbol;
  |            ^~~~~~~~~~~~~~
  = help: Check the identifier's spelling, declaration, and scope.
$ vix plugin list
echo-value 1b8dec01547dd92b64208c58b0bbe88d6c7c26c5
$ printf 'still works\n' | vix echo-value
still works
```

The update returned status `2`. The old commit stayed active and still ran. Correct the source, commit it, and retry. Other failure points include inaccessible Git sources, invalid or reserved names, missing targets, invalid dependencies, unsupported runtime closure, damaged catalog metadata, host mismatch, and executable digest mismatch. A candidate generation may be cleaned up during failure handling or by a later management operation; do not infer that all caches and temporary files are rolled back. Builds and plugins execute with the user's privileges.

## Source code

- [CLI.cpp — Built-in and direct-source precedence, dispatch, and help routing](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp)
- [Managed.hpp — Public plugin manager entry points](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/include/vix/cli/plugins/Managed.hpp)
- [Managed.cpp — Git acquisition, validation, native build, storage, and child execution](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/plugins/Managed.cpp)
- [ManagedPluginsTest.py — Managed plugin lifecycle regression cases](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/tests/ManagedPluginsTest.py)

## Related documentation

- [Plugins](/docs/toolchain/plugins/)
- [`vix.plugin.toml`](/docs/toolchain/manifests/vix-plugin-toml/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [`vix build`](/docs/toolchain/commands/build/)
- [`vix run`](/docs/toolchain/commands/run/)
- [`vix add`](/docs/toolchain/commands/add/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [Standard](/docs/standard/)
- [Domains](/docs/domains/)
- [Global CLI options](/docs/toolchain/commands/global/)
- [Diagnostics](/docs/diagnostics/)
- [Official Vix Registry](https://registry.vixcpp.com/)
