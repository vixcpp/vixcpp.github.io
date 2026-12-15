# CLI invocation and global options

The 3.0.0 executable accepts `vix <command> [options]`, `vix <source.cpp> [options] [-- program-args...]`, and `vix help <command>`. Run `vix help` for the registered command list and `vix help build` (or another registered name) for that command's usage. The direct `.cpp` form uses the Run workflow. There is no released `vix try` or `vix uninstall` command; older Vix installations may have different commands.

The CLI recognizes `--verbose`, `--quiet` or `-q`, `--help` or `-h`, and `--version` or `-v` before a built-in command. Verbosity options also work after built-in command names. Repeating the same verbosity mode does not change its meaning; combining verbose and quiet is an argument error with status 2. `-v` requests the version; it is **not** a verbose alias. `vix help <command>` and a command's leading `--help` print command help.

A Run or Dev command passes everything after `--` to the application. For example, `vix run main.cpp -- --verbose -q` delivers those two tokens to the program rather than changing Vix output. An installed plugin receives its own arguments without Vix parsing them as built-in command options. The `--compiler`, `--linker`, and `--cmake` groups documented on the relevant command pages have their own termination rules; use the `--` boundary for program arguments.

## Output and failures

Ordinary status and activity lines belong to the Toolchain; the user's program retains its standard input, output, and error streams. Quiet mode reduces successful Toolchain chatter but does not suppress errors. Verbose mode exposes additional supported technical evidence. `NO_COLOR` disables ANSI styling; redirected diagnostic output is plain text. A diagnostic without a source coordinate does not acquire an invented file or line. The [diagnostic reference](/docs/diagnostics/) explains the codes and evidence model.

An exit status belongs to the operation. For instance, `vix fmt --check` uses status 1 for differences, whereas native `vix test` uses 1 when tests fail and 2 when setup or compilation fails. Run preserves the executed program's status. Do not interpret every nonzero status as a compilation error; consult the selected [command reference](/docs/toolchain/commands/) and the diagnostic message.

## Relevant environment

These variables are read or written by released Toolchain paths. An internal variable in the source tree is not automatically a stable configuration interface.

| Variable | Scope |
| --- | --- |
| `CXX`, `CC` | External compiler selection and build identity where the relevant native or compatibility path uses them. The compiler and linker remain external prerequisites. |
| `VIX_REGISTRY_CONFIG` | Explicit path to the user [Registry routing and trust file](/docs/toolchain/manifests/registries-toml/). |
| `VIX_PUBLISH_CONFIG` | Explicit path to the user [publication configuration](/docs/toolchain/manifests/publishing-toml/) for a private Registry. |
| `VIX_REGISTRY_TOKEN` | Noninteractive publication credential for the official Registry. Keep its value out of source control and logs. |
| `XDG_CONFIG_HOME`, `HOME` | Default user configuration location when an explicit path is absent. |
| `XDG_CACHE_HOME`, `HOME` | Package content store location; offline acquisition requires verified local content. |
| `XDG_STATE_HOME`, `HOME` | Durable authenticated Registry lifecycle and trust state. Do not delete it to evade a known revocation. |
| `NO_COLOR` | Suppresses diagnostic ANSI color, including when a terminal is attached. |
| `VIX_LOG_LEVEL` | Logger threshold: `trace`, `debug`, `info`, `warn`, `error`, or `critical`; aliases `warning`, `err`, and `fatal` are accepted. An invalid value produces an argument diagnostic. |

`VIX_HOME` and installation receipts belong to experimental managed distribution paths. They are not required to run a manually extracted release. The CLI sets some variables for child processes and SDK selection; those implementation details should not be treated as a second project manifest. For SDK layout and version matching, see [installation](/docs/installation/).
