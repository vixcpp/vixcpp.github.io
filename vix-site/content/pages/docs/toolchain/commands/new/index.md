# `vix new`

`vix new <path>` creates a minimal native C++20 project in a new or empty destination directory. It writes a `vix.toml`, source file, and the project layout needed for an executable. It does not resolve packages, run an application, or overwrite a populated project. The target can then be built with `vix build` or run with `vix run`.

```sh
vix new hello
cd hello
vix run
```

The path may be relative or absolute; a relative path is resolved from the invocation directory. If the destination is not suitable, the command reports an error rather than merging with arbitrary existing files. Use [`vix init`](/docs/toolchain/commands/init/) when you already have a directory that should become a project. The generated manifest is ordinary TOML, so inspect and edit it as the project grows.

With the published Linux x86-64 3.0.0 CLI, creating `/tmp/vix-doc-workflows/sample` in an isolated fixture returned status 0 and printed:

```text
Created native C++ project sample
Next: open the project directory and run vix run
```

A subsequent `vix run --dir /tmp/vix-doc-workflows/sample --diagnostics=off` compiled the generated target and printed `Hello, world!`. Running `vix build --dir /tmp/vix-doc-workflows/sample` after that reported `Up to date`. Compilation durations are measured and differ by machine; they are not fixed reference output.

## Source at the documented revision

[src/commands/NewCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/NewCommand.cpp).
