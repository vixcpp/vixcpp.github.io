# `vix add`

`vix add` declares a direct package requirement in a native project's `vix.toml`, resolves the dependency graph, and writes selected Registry versions or Git commits to `vix.lock`. It reads metadata during resolution; it does **not** install package content. [`vix install`](/docs/toolchain/commands/install/) materializes locked content, and [`vix build`](/docs/toolchain/commands/build/) can acquire missing content while constructing targets.

```text
vix add <publisher>/<package> [--registry <id>] [--version exact=<version>|compatible=<version>]
vix add <git-url> [--branch <name>|--tag <name>|--commit <object-id>]
```

The command requires a native `vix.toml` in the current directory. The audited CLI source is `076a8be52e91219d7ed5425770acf73f28750440` in Vix checkout `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The installed CLI used for review reported `vix 3.0.0-dev.127227c`, a different development revision.

## Command help

`vix help add` and `vix add --help` returned identical text:

```console
$ vix add --help
Usage:
  vix add <publisher>/<package> [options]
  vix add <git-url> [revision]

Add a package requirement to the current project.

Options:
  --registry <id>          Select a logical Registry
  --version <constraint>   Select exact= or compatible= version
  --branch <name>          Select a Git branch
  --tag <name>             Select a Git tag
  --commit <object-id>     Select a full Git commit ID
```

The [public options](#public-options) section describes accepted values and restrictions. The parser requires each option value as the next argument. No short aliases are exposed. Although help shows `[revision]`, the public parser accepts only named Git revision selectors.

## Dependency lifecycle

| Command | Responsibility |
| --- | --- |
| `vix add` | Add a root requirement and resolve `vix.toml` with `vix.lock`. |
| [`vix install`](/docs/toolchain/commands/install/) | Acquire and materialize the exact locked graph without selecting newer versions. |
| [`vix update`](/docs/toolchain/commands/update/) | Resolve declared requirements again. |
| [`vix remove`](/docs/toolchain/commands/remove/) | Remove a root and prune unreachable locked nodes. |
| [`vix build`](/docs/toolchain/commands/build/) | Acquire missing locked content and build package and project targets. |

The manifest expresses requirements; the lockfile records the selected graph. Review and commit both. A lockfile does not pin the compiler, SDK, platform, or system libraries.

## Add a Registry package

A Registry requirement names a publisher and package in a logical Registry. Before adding one, create a native project with `vix.toml`. Vix 3.0.2 has an authenticated built-in route for the [official Vix Registry](https://registry.vixcpp.com/); private Registries and explicit overrides use [Registry routing and trust](/docs/toolchain/manifests/registries-toml/). Inspect the package's published versions and exports before choosing an API to include in your program.

```text
vix add <publisher>/<package>
vix add <publisher>/<package> --version exact=<published-version>
vix install
vix build
```

The first form selects the highest eligible stable release and records a compatible minimum. The second requests one exact published version. Both resolve the dependency graph and update `vix.toml` and `vix.lock`; neither command compiles a target or guarantees that the package's public API suits your project. `vix install` acquires the locked content, and `vix build` constructs the target with its declared package export.

For a project with one executable and one package export, the command may attach that export automatically. With several targets or exports, declare [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) explicitly. A root requirement alone does not attach every export to every target. Review the manifest and lockfile diff after adding a package.

Check a package's current releases and exports in the official Registry before using them. A web page response alone does not authenticate the CLI's release metadata or establish that a selected version is still eligible.

## Identity and supported sources

A Registry identity is the triple *(logical Registry, publisher, package)*. The positional name is `publisher/package`; `--registry` selects the logical Registry and defaults to `vix`. Names use lowercase ASCII letters and digits with single internal hyphens. Registry IDs may contain dot-separated valid segments. Case is significant: `Acme/Wrapper` is rejected rather than normalized. The same publisher/package text in two logical Registries denotes different identities.

For Git, the repository URL identifies the source. The CLI derives a project alias beginning with `git-` from the last repository path component; this is not a Registry publisher or canonical package identity. The repository needs its own `vix.package.toml`. The public command accepts supported Git URLs, including a local `file:///` URL, but not a plain directory path, arbitrary archive, or direct Registry URL. HTTP(S) URLs with embedded credentials are rejected by the parser. A configured Registry can use HTTPS or a local `file:` metadata location; the logical ID selects that configuration.

| Source | Public form | Selection |
| --- | --- | --- |
| Default Registry | `vix add publisher/package` | Highest eligible stable release establishes an initial compatible requirement. |
| Configured Registry | `vix add publisher/package --registry <id>` | Same selection within the configured Registry. |
| Git default branch | `vix add <git-url>` | Discover default branch and resolve its full commit. |
| Git branch, tag, or commit | `vix add <git-url> --tag v1` | Resolve exactly the selected ref form. |

There is no public `--alias` or local non-Git package argument. Registry and Git can coexist as roots and transitive dependencies in one graph.

### Git source

A Git requirement stores the repository locator and one `branch`, `tag`, or full `commit` selector in `vix.toml`. The resolver records the selected commit and content digest in `vix.lock`. A branch or tag may later move; a full commit selector remains fixed. The repository must contain a supported `vix.package.toml` describing its exports. Use a Git URL such as `https://github.com/publisher/library.git`, not a plain directory path. `vix add` does not accept a raw archive or credentials embedded in the URL.

The derived alias starts with `git-` and comes from the repository path. It identifies the root within this project; it is not the package's canonical publication identity. If a derived alias collides with an existing different requirement, choose a different source identity or deliberately edit the manifest and run `vix update`.

## Version selection and dependency resolution

`--version exact=X.Y.Z` requests one Registry release. An exact prerelease, such as `exact=2.0.0-beta`, is accepted if that release exists. `--version compatible=X.Y.Z` accepts stable releases at or above the minimum within these bounds:

| Minimum | Eligible family |
| --- | --- |
| `1.2.3` | Same major, at least `1.2.3`. |
| `0.2.3` | Same `0.2`, at least `0.2.3`. |
| `0.0.3` | Only `0.0.3`. |

Compatible requirements exclude prereleases and require a stable minimum. With no explicit version, `vix add` queries authenticated metadata, chooses the highest eligible stable release that is neither yanked nor revoked, and writes a compatible requirement starting at it. A deprecated release remains eligible with its warning. A yanked release may be eligible for an exact request under the lifecycle policy; revoked releases are rejected. These are Registry rules, not Git ref rules.

The resolver collects roots and package-declared transitive requirements, tries eligible Registry releases in descending version order, and backtracks on conflicts. It selects one version per logical Registry identity and one commit per normalized Git repository in the graph. It does not install several versions of that identity side by side. Shared requirements point to one node; incompatible requirements or a cycle fail resolution.

For a shared transitive dependency, both parent packages point to one resolved node when their requirements are compatible. Removing one parent does not imply that the shared node is no longer needed. If requirements conflict or form a cycle, resolution fails before the new manifest and lock are published.


## Manifest and lockfile

Registry additions create a `[[packages]]` entry with `alias`, `source = 'registry'`, Registry identity fields, and `[packages.requirement]`. Git additions use `source = 'git'`, `repository`, and `[packages.revision]` with `branch`, `tag`, or `commit`. The same schema can be written manually in [`vix.toml`](/docs/toolchain/manifests/vix-toml/), subject to validation. Existing declarations are serialized along with the new one; whitespace and quote style can change. A root requirement and a target's use of an export are separate declarations.

[`vix.lock`](/docs/toolchain/manifests/vix-lock/) records roots, selected Registry versions or Git commits, exact content digests, and graph edges. It is generated evidence, not another manifest for manual edits. Adding a requirement can change previously selected nodes when the graph is resolved again. Inspect the lock diff. An identical add returns early and does not prove that the old lock is current.

The selected graph and verified content support repeatable package selection. They do not promise byte-identical builds across toolchains. [`vix install --offline`](/docs/toolchain/commands/install/) needs the exact content and sufficient trusted metadata already stored locally.

## Acquisition, storage, and build integration

`vix add` can populate trusted metadata state and project mutation state. It does not guarantee headers or libraries are installed. `vix install` fetches or reuses exact locked content, checks digests and the package contract, and materializes it. The native planner reads package exports and target relationships; native static or shared targets may be compiled and linked, while interface targets contribute include requirements without a library artifact. The package contract and target use determine which exports participate in a build.

On the tested host, materialized packages appeared under `.vix/packages/packages/sha256/<digest>/` and canonical cached objects under `$XDG_CACHE_HOME/vix/package-content/objects/sha256/<digest>`. Build outputs appeared under `.vix/build/<context>/backend/`. These are observed implementation paths, not permanent public paths. Repeated acquisition can reuse verified content. Missing or corrupted cached content may require a refetch or fail offline. Concurrent operations use project and content-store coordination; no universal guarantee of one download across all projects is established.

A package's `vix.package.toml` declares its integration type and exports. Its native `vix.toml` defines how exported targets are built. Package targets can carry their own dependencies. On the published Vix 3.0.1 Linux x86-64 Engine path, native Vix package exports do not require CMake or Ninja. Other published hosts use the generated CMake compatibility backend by default, and an explicitly used `cmake-config` export also requires that route. The [build-system guide](/docs/toolchain/build-system/) explains these boundaries. Compilation requirements, platform compatibility, and runtime libraries remain package-specific; `vix add` alone does not establish that a package builds on every target platform.

## Integrity and trust

Registry resolution requires an authenticated authority and Ed25519 trust anchor. Vix 3.0.2 embeds the official Registry's public recovery anchor; an explicitly configured private Registry needs its own verified key. The client verifies signed Registry metadata before accepting release information. Later acquisition checks the exact content digest in the lock. Git refs resolve to full commits; acquisition checks Git package content against the locked digest. A branch or tag can move before a later resolution.

Integrity identifies content selected through a trusted source. It does not establish publisher intent, code safety, license suitability, or harmless build logic. Packages build with the local toolchain without a package sandbox. Review dependencies and trusted authorities. Do not put credentials in repository URLs or commit private Registry tokens. An offline client cannot discover a revocation it has never received, but cannot ignore a revocation already in trusted local state.

## Failure effects and diagnostics

`vix add` rejects malformed identities, unsupported source forms, missing values, incompatible selectors, and unsupported version syntax before changing the project. An exact version absent from authenticated metadata produces [`error[P0000]`](/docs/diagnostics/P0000/) with a “requested package version not found” message, the requested version, and currently available versions when known. A version marked **revoked** instead produces a revocation message and may include the Registry's reason. Revocation is a terminal lifecycle state; retrying the same exact version will not make it eligible. Select another published version only after assessing the reason for revocation.

Without `--version`, the CLI selects an eligible stable release. Current source distinguishes an unknown package (`package not found`), a package with only prereleases, and a package whose stable releases are excluded by lifecycle policy. Supplying an exact version cannot repair a genuinely unknown package. Check spelling, publisher, logical Registry, trusted routing, and the published package page. For a prerelease, request its exact version explicitly; `compatible` requires a stable minimum.

The package alias is a project-local name used by `[[targets.package-uses]]`. Registry additions derive it from the package name; Git additions derive it from the repository path. Adding the **same** requirement again reports it as already added and need not refresh a stale lock. Adding a different requirement under the same alias produces an alias conflict and leaves the existing declaration in place. To change a requirement, edit `[[packages]]` deliberately and run [`vix update`](/docs/toolchain/commands/update/); or remove the old root with [`vix remove`](/docs/toolchain/commands/remove/) before adding a different one. Review the resulting lock and target uses.

Authenticated Registry metadata requires a verified Ed25519 trust anchor. Vix 3.0.2 includes the official Registry recovery anchor; Vix 3.0.1 needed manual configuration. For a private Registry, obtain its key through an authenticated operator channel and configure [`registries.toml`](/docs/toolchain/manifests/registries-toml/). A missing or invalid custom key can produce [`error[P0000]`](/docs/diagnostics/P0000/) before package lookup; it does not establish whether a package exists. HTTPS certificate verification is a separate transport check. On Linux, Vix 3.0.2 locates a usable system CA bundle unless `SSL_CERT_FILE` or `SSL_CERT_DIR` is set. If TLS verification fails, correct the hostname, chain, or trusted CA configuration. Do not disable either verification layer.

Registry resolution may persist authenticated lifecycle information. A revoked version is rejected after that state is authenticated even if its content was previously cached or locked. Offline operation cannot learn a new revocation while disconnected, but does not erase a revocation already stored locally. See [Registry lifecycle](/docs/toolchain/registry/) and [`vix install`](/docs/toolchain/commands/install/) for locked-content checks.

Resolution and validation errors normally leave `vix.toml` and `vix.lock` unchanged. Vix snapshots both, resolves, rechecks them, and uses a mutation journal. Network effects, interruption, filesystem failures, and writers that ignore its project lock prevent a blanket promise that every partial external effect is rolled back. Inspect the project state after an unusual failure before retrying. `P0000` is a broad package classification, not a synonym for “package not found”; command syntax errors use [`error[A0000]`](/docs/diagnostics/A0000/).

## Public options

| Option | Source | Effect |
| --- | --- | --- |
| [`--registry <id>`](#registry) | Registry only | Select a configured logical Registry; default `vix`. |
| [`--version <constraint>`](#version) | Registry only | Set an exact or compatible version requirement. |
| [`--branch <name>`](#branch) | Git only | Select a branch. |
| [`--tag <name>`](#tag) | Git only | Select a tag. |
| [`--commit <object-id>`](#commit) | Git only | Require a full commit ID. |

### Registry

`--registry <id>` follows `publisher/package`. It selects a logical Registry configured with a location and trusted authority. The default is `vix`. It does not take a URL and cannot be combined with a Git URL. Unknown or untrusted Registries fail during metadata acquisition.

### Version

`--version exact=X.Y.Z` or `--version compatible=X.Y.Z` follows a Registry package. Exact may include a valid prerelease; compatible requires a stable minimum. It cannot be used with Git. A syntactically valid but unavailable version fails resolution. Repetition or a missing value is an argument error.

### Branch

`--branch <name>` follows a Git URL. It resolves that branch to a full commit in the lockfile. Without any Git selector, the command discovers the repository's default branch. A later update may select a new commit. It is mutually exclusive with `--tag` and `--commit`.

### Tag

`--tag <name>` follows a Git URL. It resolves that tag to a full commit. A tag name is mutable if the repository owner moves it. It is mutually exclusive with `--branch` and `--commit`.

### Commit

`--commit <object-id>` follows a Git URL. The parser requires a complete lowercase hexadecimal object ID of 40 or 64 characters; a short hash is rejected. The commit must be obtainable through Git transport and contain a valid package. It is mutually exclusive with other revision selectors.

`--help` is handled by global CLI help dispatch; `vix add --help` prints help without changing the project. The add parser exposes no `--offline`, `--quiet`, `--alias`, or local-path option.

## Source code

- [AddCommand.cpp: Command entry and dispatch](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/AddCommand.cpp)
- [PackageCommandRuntime.cpp: Public parsing, Registry configuration, and requirement inference](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [NativeDependencyMutation.cpp: Graph resolution and manifest/lock publication](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDependencyMutation.cpp)
- [Resolver.cpp: Version and Git revision selection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Resolver.cpp)
- [Lockfile.cpp: Resolved lockfile construction and validation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Lockfile.cpp)
- [RegistryMetadataSource.cpp: Signed Registry metadata verification](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryMetadataSource.cpp)
- [GitPackageMetadataSource.cpp: Git revision and package metadata](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/GitPackageMetadataSource.cpp)
- [PackageContentAcquisition.cpp: Locked content acquisition and digest checks](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageContentAcquisition.cpp)
- [ProjectMutation.cpp: Project-state journal, publication, and recovery](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/util/ProjectMutation.cpp)

## Related documentation

- [`vix remove`](/docs/toolchain/commands/remove/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Registry](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [Diagnostics](/docs/diagnostics/)
