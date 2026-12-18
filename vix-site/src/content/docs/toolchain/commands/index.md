# Commands

[Invocation, global options, and environment](/docs/toolchain/commands/global/) describes behavior shared by the built-in commands.

The CLI's help output is authoritative for available options in the installed version. `vix new path` creates a native project; `vix init` adopts the current directory. `vix build` produces project artifacts or an accessible executable for one source file. `vix run` builds if needed and executes. `vix dev` watches for development changes, `vix test` runs registered tests, and `vix fmt` formats supported sources or checks layout.

```console
$ vix main.cpp
$ vix build main.cpp -r
$ ./main
$ vix new app
$ cd app
$ vix run
```

`vix add`, `remove`, `install`, and `update` manage package requirements and locked selections. `vix publish` publishes an authorized Registry package. `vix plugin` manages explicitly installed executable plugins; `vix upgrade` is an experimental managed-update command. A manually extracted complete distribution needs no installer and is replaced through its owner's chosen installation method.

Global `--verbose` and `--quiet` apply to built-in commands. Use `--` to begin application arguments for Run or Dev; options after that boundary belong to the program. For a standalone source, `-c` forwards compiler arguments and `-l` forwards linker arguments. External CMake configuration forwarding is restricted to its compatibility route. See `vix help build` for exact grouping syntax.

## Source code

- [Dispatch.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/Dispatch.cpp) registers the built-in command names and their handlers.

## Related documentation

- [Global options](/docs/toolchain/commands/global/)
- [Native build system](/docs/toolchain/build-system/)
- [Toolchain diagnostics](/docs/diagnostics/)
