# CLI invocation and global options

The 3.0.0 executable accepts `vix <command> [options]`, `vix <source.cpp> [options] [-- program-args...]`, and `vix help <command>`. Run `vix help` for the registered command list and `vix help build` (or another registered name) for that command's usage. The direct `.cpp` form uses the Run workflow. There is no released `vix try` or `vix uninstall` command; older Vix installations may have different commands.

The CLI recognizes `--verbose`, `--quiet` or `-q`, `--help` or `-h`, and `--version` or `-v` before a built-in command. Verbosity options also work after built-in command names. Repeating the same verbosity mode does not change its meaning; combining verbose and quiet is an argument error with status 2. `-v` requests the version; it is **not** a verbose alias. `vix help <command>` and a command's leading `--help` print command help.

A Run or Dev command passes everything after `--` to the application. For example, `vix run main.cpp -- --verbose -q` delivers those two tokens to the program rather than changing Vix output. An installed plugin receives its own arguments without Vix parsing them as built-in command options. The `--compiler`, `--linker`, and `--cmake` groups documented on the relevant command pages have their own termination rules; use the `--` boundary for program arguments.

## Placement and precedence

For built-in commands, `vix --verbose build` and `vix build --verbose` select the same verbose presentation mode; `vix --quiet build` and `vix build --quiet` select quiet mode. The same placement rule applies to `run`. In isolated tests, both quiet build forms returned successfully without routine output, while both quiet run forms still printed the program's output. The verbose runs displayed different work because the first invocation compiled and the next reused its artifact; option placement does not force a rebuild.

Combining `--verbose` and `--quiet` on either side of a built-in command is an argument error ([`error[A0000]`](/docs/diagnostics/A0000/), status 2). Options after `--` in a Run or Dev invocation belong to the program. An installed executable plugin is a separate dispatch boundary: global options before its name affect Vix, while tokens after its name, including `--help`, `--verbose`, `--quiet`, and `--`, are passed to the plugin. See [`vix plugin`](/docs/toolchain/commands/plugin/) for that contract.

## Output and failures

Ordinary status and activity lines belong to the Toolchain; the user's program retains its standard input, output, and error streams. Quiet mode reduces successful Toolchain chatter but does not suppress errors. Verbose mode exposes additional supported technical evidence. `NO_COLOR` disables ANSI styling; redirected diagnostic output is plain text. A diagnostic without a source coordinate does not acquire an invented file or line. The [diagnostic reference](/docs/diagnostics/) explains the codes and evidence model.

An exit status belongs to the operation. For instance, `vix fmt --check` uses status 1 for differences, whereas native `vix test` uses 1 when tests fail and 2 when setup or compilation fails. Run preserves the executed program's status. Do not interpret every nonzero status as a compilation error; consult the selected [command reference](/docs/toolchain/commands/) and the diagnostic message.

## Relevant environment

These variables are read or written by released Toolchain paths. An internal variable in the source tree is not automatically a stable configuration interface.

| Variable | Scope |
| --- | --- |
| `CXX`, `CC` | External compiler selection and build identity where the relevant native or compatibility path uses them. The compiler and linker remain external prerequisites. |
| `AR` | Archive tool for static-library targets on the Linux native Engine path. It is invoked as an external executable. |
| `LDFLAGS` | Additional linker arguments on the Linux native Engine path; they participate in its link signature. Other backends may interpret this conventional variable differently. |
| `PATH` | Executable discovery for compilers, build tools, Git and other external tools. Vix does not bundle a complete C++ compiler toolchain. |
| `CMAKE_PREFIX_PATH` | Existing CMake prefix paths are preserved when the CLI prepends its selected SDK prefix for compatibility or external CMake workflows. |
| `VIX_REGISTRY_CONFIG` | Explicit path to the user [Registry routing and trust file](/docs/toolchain/manifests/registries-toml/). |
| `VIX_PUBLISH_CONFIG` | Explicit path to the user [publication configuration](/docs/toolchain/manifests/publishing-toml/) for a private Registry. |
| `VIX_REGISTRY_TOKEN` | Noninteractive publication credential for the official Registry. Keep its value out of source control and logs. |
| `XDG_CONFIG_HOME`, `HOME` | Default user configuration location when an explicit path is absent. On Windows, applicable home fallback paths use `USERPROFILE`. |
| `XDG_DATA_HOME` | Managed plugin data location on platforms using XDG directories. |
| `XDG_CACHE_HOME`, `HOME` | Package content store location; offline acquisition requires verified local content. |
| `XDG_STATE_HOME`, `HOME` | Durable authenticated Registry lifecycle and trust state. Do not delete it to evade a known revocation. |
| `NO_COLOR` | Suppresses diagnostic ANSI color, including when a terminal is attached. `TERM` also participates in terminal capability detection; it is not a Vix theme setting. |
| `ASAN_OPTIONS`, `UBSAN_OPTIONS` | Sanitizer runtime settings inherited by a child program. The Run path can add report transport settings while retaining existing values. These external runtime settings do not guarantee a specific Vix diagnostic classification. |
| `LD_LIBRARY_PATH` | On applicable Linux Run paths, Vix can prepend packaged runtime library locations for the child process while retaining an existing value. |
| `VIX_LOG_LEVEL` | Logger threshold: `trace`, `debug`, `info`, `warn`, `error`, or `critical`; aliases `warning`, `err`, and `fatal` are accepted. An invalid value produces an argument diagnostic. |

`VIX_HOME` and installation receipts belong to experimental managed distribution paths. They are not required to run a manually extracted release. The CLI sets some variables for child processes and SDK selection; those implementation details should not be treated as a second project manifest. For SDK layout and version matching, see [installation](/docs/installation/).

The implementation also reads internal development switches such as `VIX_NATIVE_ENGINE_PLANNER`, `VIX_GRAPH_EXECUTOR`, and `VIX_SELECTED_SDK_PREFIX`. They are not public configuration contracts for a project. In particular, the last value is set by the CLI after selecting its matching SDK; manually substituting a prefix can defeat version matching.

## Source code

- [Dispatch.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/Dispatch.cpp) parses shared options and dispatches commands.
- [CLI.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/CLI.cpp) implements CLI presentation and shared configuration.

## Related documentation

- [Command index](/docs/toolchain/commands/)
- [Toolchain diagnostics](/docs/diagnostics/)
- [Installation](/docs/installation/)
