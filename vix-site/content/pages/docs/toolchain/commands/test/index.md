# `vix test`

`vix test [filter] [options]` builds and executes tests registered by the selected project. In a native project, each test names an executable target in `vix.toml`, and test processes run from the project root even when the command was invoked elsewhere with `--dir`. The optional filter is a literal, case-sensitive substring of the test name. `--list` shows registered tests without running them.

```sh
vix test
vix test --list
vix test network -d examples/project
```

Native Test continues after an individual test failure unless `--fail-fast` is set. It preserves the failed test's output and exit evidence; successful details are available with `--verbose`. Native Test returns status 0 for successful execution, 1 when one or more tests fail, 2 for configuration, compilation, or orchestration failure, and 130 for user cancellation. An application that returns 130 independently remains an individual test failure, not proof that the user cancelled the operation. No registered tests and no matching tests are reported distinctly.

`-d, --dir <path>` selects the project, `-w, --watch` repeats tests after relevant changes, and `--verbose` and `-q, --quiet` control Toolchain presentation. Native development tests use recommended diagnostics by default; `--san`, `--asan`, `--ubsan`, `--tsan`, or `--diagnostics=off` select the mode. External CMake projects retain CTest behavior. `--ctest <args...>` forwards remaining arguments only on that route; native tests do not reinterpret arbitrary CTest options.

## Command help

`vix test --help` and `vix help test` print the released usage, including option grouping and platform notes. Shared verbosity and forwarding rules are in the [CLI invocation reference](/docs/toolchain/commands/global/).

## Source at the documented revision

[src/commands/TestsCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/TestsCommand.cpp).
