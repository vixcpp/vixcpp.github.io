# `vix run` and direct source execution

`vix run [target|source.cpp] [options] [-- program-args...]` builds if necessary and executes one application. `vix main.cpp` is the direct-source shorthand for the same development workflow. Run may use an internal cached artifact and does not publish an executable into the invocation directory. Use [`vix build main.cpp`](/docs/toolchain/commands/build/) when you need a named executable for direct execution or deployment.

```sh
vix run
vix run app -- --port 8080
PORT=8080 vix main.cpp -- input.txt
```

Everything after `--` is an application argument, including tokens such as `--verbose` and `-q`. Vix.cpp inherits the process environment, standard input, output, and error streams. `--env <K=V>` overrides one runtime variable, and `--cwd <path>` selects the application working directory. The application's exit status is preserved; an application independently returning 130 is distinct from user cancellation.

`-d, --dir <path>` chooses the project, and `-r, --release` selects Release settings. For a standalone source, `-c, --compiler <args...>` and `-l, --linker <args...>` forward exact build tokens. `-m, --cmake <args...>` applies only to an external CMake route. These groups end at another recognized Vix.cpp option or the `--` program boundary; `-c=<arg>` forwards one collision-prone token explicitly.

Recommended development diagnostics are enabled by default when Vix.cpp controls compilation. `--san`, `--asan`, `--ubsan`, and `--tsan` select a specific mode; `--diagnostics=off` disables the automatic mode for that invocation. A sanitizer report can require runtime instrumentation support. The accepted combined ASan/UBSan mode may retain raw UBSan evidence when its report transport cannot authenticate a narrower semantic classification.

## Command help

`vix run --help` and `vix help run` print the released usage, including option grouping and platform notes. Shared verbosity and forwarding rules are in the [CLI invocation reference](/docs/toolchain/commands/global/).

`--quiet` (or `-q`) reduces Toolchain output while retaining application output and diagnostics.

## Source at the documented revision

[src/commands/RunCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/RunCommand.cpp).
