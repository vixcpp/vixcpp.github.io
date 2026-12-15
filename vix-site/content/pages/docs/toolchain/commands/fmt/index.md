# `vix fmt`

`vix fmt [file|directory] [options]` formats owned C++ sources or an explicitly selected source path using clang-format 18.x. It preserves include order and does not rewrite project configuration. Without a selection, the command uses the project context; `-d, --dir <path>` changes the project root used to resolve a relative selection.

`--check` reports differences without writing files, which makes it suitable for CI. Status 0 means success, 1 means the check found formatting differences, and 2 means an operational or partial failure. `--verbose` reports the backend version and each file result. `-q, --quiet` hides ordinary progress and summaries, but not failures.

```sh
vix fmt
vix fmt main.cpp
vix fmt src/ --check
```

Formatting is a deliberate source mutation unless `--check` is used. Review the affected paths before invoking it on an unfamiliar project. The command requires a compatible clang-format executable in the installed environment; it does not install one silently.

## Command help

`vix fmt --help` and `vix help fmt` print the released usage, including option grouping and platform notes. Shared verbosity and forwarding rules are in the [CLI invocation reference](/docs/toolchain/commands/global/).

## Source at the documented revision

[src/commands/FmtCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/FmtCommand.cpp).
