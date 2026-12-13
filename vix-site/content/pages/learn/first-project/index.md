# First project

Create a native project and inspect its manifest:

```sh
vix new hello
cd hello
vix run
```

The generated `vix.toml` declares a C++20 project and an executable target. `vix build` produces the selected project artifacts, `vix run` builds when needed and executes the application, and `vix test` runs registered tests. The [commands guide](/docs/toolchain/commands/) explains the other public operations.

A project can add Git or Registry dependencies with `vix add`. Commit the manifest and lockfile when you want other developers and CI to resolve the same package identities. The [dependency guide](/docs/toolchain/dependencies/) explains the difference between installing locked content and updating versions.
