# `vix new`

`vix new <path>` creates a minimal native C++20 project in a new or empty destination directory. It writes a `vix.toml`, source file, and the project layout needed for an executable. It does not resolve packages, run an application, or overwrite a populated project. The target can then be built with `vix build` or run with `vix run`.

```sh
vix new hello
cd hello
vix run
```

The path may be relative or absolute; a relative path is resolved from the invocation directory. If the destination is not suitable, the command reports an error rather than merging with arbitrary existing files. Use [`vix init`](/docs/toolchain/commands/init/) when you already have a directory that should become a project. The generated manifest is ordinary TOML, so inspect and edit it as the project grows.
