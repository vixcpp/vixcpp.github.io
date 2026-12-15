# `vix add`

`vix add <publisher>/<package>` declares a Registry package requirement in the current native project. `vix add <git-url> [revision]` declares a Git package. Both sources use the same resolver, target relationships, verified content store, and `vix.lock`; Git is not a separate package manager. The command reports the selected version or commit and the package's available exports.

```sh
vix add softadastra/math-utils
vix add softadastra/math-utils --version compatible=1.2.0
vix add https://github.com/example/library.git --tag v1.2.0
```

`--registry <id>` selects a configured Registry. `--version <constraint>` accepts `exact=` or `compatible=` followed by a version. Git selection accepts exactly one of `--branch`, `--tag`, or `--commit` with a full commit ID. Without an explicit Registry version, the CLI chooses an eligible stable release according to its Registry policy; it does not treat a nonexistent package as a prerelease problem. Transport, trust, lifecycle, and version-constraint failures remain distinct diagnostics.

When one executable target and one package export make the association unambiguous, Vix.cpp can attach the export automatically. A project with several possible targets or exports needs an explicit `package-uses` relationship in `vix.toml`. Repeating an identical requirement is idempotent and preserves the existing graph. A genuine alias conflict is an error; the CLI does not silently replace a different package.

Adding a requirement changes the manifest and lockfile transactionally after successful resolution. Review both in version control. It may contact a Registry or Git remote, but already verified content can be reused according to the selected operation's policy. See [dependency management](/docs/toolchain/dependencies/) for offline and lockfile behavior.

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/commands/AddCommand.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/AddCommand.cpp)

## Related documentation

- [Toolchain documentation](/docs/toolchain/)
