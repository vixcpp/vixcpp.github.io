# First project

Use the native Toolchain to create and run a C++20 executable project:

```sh
vix new hello
cd hello
vix run
```

`vix new` writes a `vix.toml` that declares the project and its executable target. The [manifest reference](/docs/toolchain/manifests/vix-toml/) explains the target's source files and relationships. `vix build` produces project artifacts, `vix run` builds when necessary and executes a selected executable, and `vix test` runs declared tests. Building a project does not create the standalone source command's `./main` output contract.

On the published Linux 3.0.0 archive, the generated example produced this cold run, followed by the shown warm run. Durations depend on the host:

```text
Compiling sample...
Compiling sample 0.83s
Linking sample 0.09s
Hello, world!
```

```text
Hello, world!
```

Packages are declared as requirements and resolved into `vix.lock`. A package can come from Git or a Registry, and both sources participate in the same dependency graph. `vix install` materializes locked content without selecting newer versions; `vix update` is the operation that may change selections. Commit the manifest and lockfile when teammates or CI need the same package identities and revisions. See [dependency management](/docs/toolchain/dependencies/) before adding a package to a multi-target project.
