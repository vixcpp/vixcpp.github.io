# Dependencies and packages

A Vix project declares packages it needs, locks exact selections, and uses package exports in its build targets. Packages can come from Git repositories or a configured Registry. Run the commands below from a native project directory containing [`vix.toml`](/docs/toolchain/manifests/vix-toml/).

## Add a dependency

[`vix add`](/docs/toolchain/commands/add/) adds a direct requirement to [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and resolves the dependency graph into [`vix.lock`](/docs/toolchain/manifests/vix-lock/). It does not install package content or build the project. Replace the placeholders below with an actual package identity or repository URL.

### From Git

```console
vix add <git-url>
vix add <git-url> --tag <tag>
vix add <git-url> --commit <object-id>
```

With no selector, Vix discovers the repository's default branch. You can also select a named branch with `--branch <name>`. A tag or branch is resolved to a full commit in the lockfile; `--commit` requires a full lowercase Git object ID. The source must be a Git repository with a valid [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) and exported targets. A plain local directory or an arbitrary archive is not a `vix add` source. A `file:///` Git URL is accepted for local repositories.

### From a Registry

```console
vix add <publisher>/<package>
vix add <publisher>/<package> --version exact=<version>
vix add <publisher>/<package> --version compatible=<version>
```

The identity is the logical Registry plus `publisher/package`. Use `--registry <id>` when the package belongs to a configured Registry other than the default `vix`. Without `--version`, Vix selects an eligible stable release and records a compatible minimum. `exact=` requests one version; `compatible=` permits eligible stable versions within Vix's compatibility bounds. An exact prerelease may be named explicitly. See the [version selection rules](/docs/toolchain/commands/add/#version-selection-and-dependency-resolution).

Registry selection requires reachable metadata and an authenticated signing authority. Vix 3.0.2 includes the public recovery trust anchor for the official Registry; a newly installed CLI does not need a user-created [`registries.toml`](/docs/toolchain/manifests/registries-toml/) for that service. Private Registries still need independently verified trust configuration. An endpoint that cannot be reached or authenticated prevents online resolution; it is not evidence that the package is missing. The [Registry guide](/docs/toolchain/registry/) explains routing, trust, lifecycle states, and publication.

## Use a package in your project

A package identity names the source. A project **alias** names that requirement within [`vix.toml`](/docs/toolchain/manifests/vix-toml/). An **export** names a library or interface that the package makes available. Adding the requirement does not link every export to every project target.

When a project has exactly one executable target and the package has exactly one native export, [`vix add`](/docs/toolchain/commands/add/) can attach the export automatically. Otherwise, add a [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) entry under the target that uses it. This illustrative fragment shows the placement and syntax; `publisher/math-lib` is a placeholder, not a claim that the package exists:

```toml
format = 1

[project]
name = "calculator"

[[packages]]
alias = "math"
source = "registry"
registry = "vix"
publisher = "publisher"
name = "math-lib"
requirement = { exact = "1.0.0" }

[[targets]]
name = "app"
kind = "executable"
sources = ["src/main.cpp"]

[[targets.package-uses]]
package = "math"
target = "core"
visibility = "private"
```

Here, `math` is the local alias, `core` is the package export, and `app` is the consuming project target. `private` makes the use local to `app`. A library target may use `public` to propagate a requirement to its consumers; executable targets accept private package uses. The package author defines exports in [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/). Check the actual export names before editing the manifest.

The published 3.0.1 CLI constructs a verified package build graph for native package uses on its Linux x86-64 Engine path. Other published native hosts use the generated CMake compatibility backend. An explicitly used `cmake-config` export also selects that compatibility route and needs CMake and Ninja. A valid manifest alone does not prove that a particular package compiles or links in your environment. See the [build-system guide](/docs/toolchain/build-system/) for backend boundaries.

## Install the locked graph

[`vix install`](/docs/toolchain/commands/install/) acquires and materializes the exact graph in [`vix.lock`](/docs/toolchain/manifests/vix-lock/). It verifies the selected content. It does not choose newer versions, edit the manifest, or compile targets. From a project with a current lockfile:

```console
vix install
vix build
vix run
```

[`vix build`](/docs/toolchain/commands/build/) builds the required package and project targets. [`vix run`](/docs/toolchain/commands/run/) then builds as needed and starts the selected executable. If the project has requirements but its lockfile is missing or no longer matches `vix.toml`, run [`vix update`](/docs/toolchain/commands/update/) to resolve the declared graph, review the new lockfile, and install it. Install does not silently repair a stale lock.

## Update or remove a requirement

[`vix update`](/docs/toolchain/commands/update/) re-resolves **all** declared requirements and writes new selections to [`vix.lock`](/docs/toolchain/manifests/vix-lock/); it does not update the Vix CLI. The public command has no per-package selector. An exact Registry requirement stays at its specified version. A compatible requirement or a Git branch or tag can select a different eligible version or commit when the source has changed. Review the lockfile diff, then install, build, and test the project:

```console
vix update
vix install
vix build
vix test
```

[`vix test`](/docs/toolchain/commands/test/) runs registered project tests. If you need a different exact requirement, edit the manifest deliberately and run `vix update`; repeating `vix add` does not replace an existing root with the same alias.

[`vix remove`](/docs/toolchain/commands/remove/) removes one **direct** requirement and detaches its target uses. Supply the identity used by that root:

```console
vix remove <publisher>/<package>
vix remove <git-url>
```

Use `--registry <id>` with a nondefault Registry identity. Removal prunes lockfile nodes no longer reachable from any remaining root. It retains a transitive package still needed by another root, and it does not delete cached package content or edit C++ source files. After removing a package, update any source and target declarations that depended on its exports, then build and test.

## Project and package files

| File | Responsibility | Who maintains it |
| --- | --- | --- |
| [`vix.toml`](/docs/toolchain/manifests/vix-toml/) | Declares project targets, direct requirements, and package export uses. | Project author; `vix add` and `vix remove` may also edit it. |
| [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) | Declares a package's identity, exports, integration, and package-local requirements. | Package author. An ordinary consumer need not create one. |
| [`vix.lock`](/docs/toolchain/manifests/vix-lock/) | Records exact selected versions or commits, source identities, content digests, and dependency edges. | Generated by Vix; review and commit it, but do not hand-edit identities or hashes. |

The [Registry routing file](/docs/toolchain/manifests/registries-toml/) is user-level trust configuration, not a project manifest. Keep private tokens and local trust settings out of project source control.

## How resolution affects your project

A direct requirement appears in your [`vix.toml`](/docs/toolchain/manifests/vix-toml/). A package can declare further, transitive requirements in its own [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/). Vix resolves Git and Registry nodes in one graph. Shared requirements use one selected node when their constraints agree:

```text
app -> package A -> package C
    -> package B -> package C
```

Removing A keeps C while B still needs it. Incompatible constraints or a cycle stop resolution rather than producing a partial new selection. A Registry name with the same spelling in a different logical Registry is a different identity. Git revisions resolve to commits; content digests identify the acquired package bytes. A missing package, no eligible version, constraint conflict, network failure, and digest mismatch require different responses. Read the diagnostic detail rather than treating them as interchangeable.

## Reproduce selections and work offline

Commit [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and [`vix.lock`](/docs/toolchain/manifests/vix-lock/) together. On another machine or in CI, install the locked graph before building. Vix checks package content against locked digests; online Registry installation also checks current authenticated lifecycle metadata. A lockfile preserves dependency selection, not identical compiler output across SDKs, compilers, ABIs, or hosts.

[`vix install --offline`](/docs/toolchain/commands/install/) never contacts package sources:

```console
vix install --offline
```

It requires the exact verified package content in the local store. Registry nodes also require sufficient previously obtained trust state. Missing content fails offline instead of being fetched. A client offline cannot discover a new remote revocation, but it still enforces revocation already authenticated locally. A revoked Registry version is not made usable merely because its bytes are cached. See the [`vix.lock` reference](/docs/toolchain/manifests/vix-lock/) and [Registry trust and lifecycle guide](/docs/toolchain/registry/) for details.

## Troubleshooting

| Situation | Next action |
| --- | --- |
| No native `vix.toml` | Run the command from a native project root or create a project first. Check [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and argument diagnostic [`A0000`](/docs/diagnostics/A0000/). |
| Lockfile missing or stale | Run [`vix update`](/docs/toolchain/commands/update/), review its selections, then [`vix install`](/docs/toolchain/commands/install/). Install will not reselect for you. |
| Invalid Git URL, ref, or package contract | Check the exact URL, full commit ID or named ref, and the source's [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/). |
| Private Registry config or trust key missing | Verify the logical route and obtain its signing key independently. Configure [`registries.toml`](/docs/toolchain/manifests/registries-toml/); do not disable signature checks. The official Vix 3.0.2 route already has a recovery trust anchor. |
| Package missing or no eligible Registry version | Check the publisher, package, logical Registry, and constraint. [`P0000`](/docs/diagnostics/P0000/) is a broad package diagnostic; read its message and notes. |
| Conflicting requirements or dependency cycle | Inspect the direct and transitive constraints. Change a root requirement or choose compatible package versions, then run `vix update`. |
| Export unavailable | Check the package's actual `[[exports]]` names and the target's `package-uses` alias. A requirement alone does not link an export. |
| Offline content unavailable | Use online `vix install` in an authenticated environment to populate verified content, or restore a trusted cache. |
| Content digest mismatch or revoked version | Do not bypass verification. Check the source and locked identity; for a revoked version, choose an eligible replacement only after reviewing the reason. |
| Build tool or backend unavailable | Check the selected backend, C++ compiler, matching SDK, and CMake/Ninja requirements where applicable. Build failures may use [`B0000`](/docs/diagnostics/B0000/) with details. |

See the [diagnostic index](/docs/diagnostics/) for the full error references. A transport failure is not proof that a package does not exist.

## Related references

- Commands: [`vix add`](/docs/toolchain/commands/add/), [`vix install`](/docs/toolchain/commands/install/), [`vix update`](/docs/toolchain/commands/update/), [`vix remove`](/docs/toolchain/commands/remove/), [`vix build`](/docs/toolchain/commands/build/).
- Formats: [`vix.toml`](/docs/toolchain/manifests/vix-toml/), [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/), [`vix.lock`](/docs/toolchain/manifests/vix-lock/), [`registries.toml`](/docs/toolchain/manifests/registries-toml/).
- Behavior: [Registry trust and lifecycle](/docs/toolchain/registry/), [native build backends](/docs/toolchain/build-system/), [diagnostics](/docs/diagnostics/).

## Source code

The behavior above was checked against the published [Vix 3.0.1 CLI revision](https://github.com/vixcpp/cli/tree/484e4c92819ad6144dfcc9de8dbafb5b0845359a): [command parsing](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageCommandRuntime.cpp), [dependency mutation](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/NativeDependencyMutation.cpp), [package build graph](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageBuildGraph.cpp), and [locked installation](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/NativePackageInstallCommand.cpp). The command examples show syntax, not captured execution against a live Registry.
