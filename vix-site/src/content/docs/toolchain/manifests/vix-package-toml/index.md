# `vix.package.toml`

`vix.package.toml` describes a package's identity, integration model, exports, and package-local requirements. It is separate from `vix.toml`, which builds the package's own native targets. A format-1 native package needs both files at the repository root. Its public export maps a stable package-facing name to a real project target.

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "math"
version = "1.0.0"
description = "Small C++ arithmetic library"
license = "MIT"
repository = "https://github.com/example/math"
keywords = ["math", "library"]

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "math"
```

## Identity and metadata

`format` must be `1`. For Registry publication, `[package]` requires `source = "registry"`, logical `registry`, `publisher`, `name`, and immutable `version`. Optional `description`, `license`, `repository`, `homepage`, and `keywords` are part of the verified publication content and belong to that specific version. Missing metadata remains missing in the catalog; the Registry does not invent it.

Description is one line of at most 240 bytes. License accepts SPDX expression syntax up to 256 bytes; syntax validation does not independently prove that a named license is legally applicable. Repository and homepage must be HTTP or HTTPS URLs without embedded credentials and no longer than 2048 bytes. At most 12 unique keywords are allowed; each is a lowercase ASCII identifier of at most 32 bytes using letters, digits, or `-`.

For a Git package, `[package]` contains only `source = "git"`; its exact identity comes from the resolved repository and commit. Optional `[[packages]]` entries use the same requirement shapes as `vix.toml`, allowing mixed-source transitive dependencies.

## Integration and exports

`[integration].type = "native-vix"` requires `include-roots`, an array of normalized package-relative directories. A root must exist, remain inside the package, avoid overlap with other roots, and contain no symlink traversal or symlinks within its published tree. Each `[[exports]]` entry requires a unique lowercase `name` and a `project-target` naming a target in `vix.toml`. The package cannot export a target that the native project does not define.

The compatibility integration `type = "cmake-config"` instead requires `config-name`; each export uses `cmake-target` instead of `project-target`. This route preserves external CMake package semantics. The native Engine does not guess arbitrary CMake configuration behavior, and a graph explicitly requiring such an export selects the CMake compatibility route before compilation.

Publication validates package content and writes a signed immutable version through the Registry protocol. Inspect [Registry publication](/docs/toolchain/registry/) for authorization, integrity, and lifecycle rules.

## Field reference

| Field | Type and requirement | Meaning |
| --- | --- | --- |
| `format` | Required integer `1` | Package contract grammar version. |
| `[package].source` | Required `registry` or `git` | Acquisition identity model. |
| `[package].registry`, `publisher`, `name`, `version` | Required strings for Registry source; forbidden for Git source | Immutable Registry version identity. |
| `[package].description` | Optional single-line string, at most 240 bytes, Registry only | Version-specific description. |
| `[package].license` | Optional SPDX expression string, at most 256 bytes, Registry only | Declared license expression; no legal audit is implied. |
| `[package].repository`, `homepage` | Optional HTTP(S) URLs, at most 2048 bytes, Registry only | Declared source and project links, without embedded credentials. |
| `[package].keywords` | Optional array of up to 12 unique lowercase ASCII identifiers, Registry only | Searchable, version-specific keywords. |
| `[[packages]]` | Optional package requirement tables | Transitive Git or Registry requirements, with the same source-specific shape as `vix.toml`. |
| `[integration].type` | Required `native-vix` or `cmake-config` | Determines how exports are interpreted. |
| `[integration].include-roots` | Required string array for `native-vix` | Published, normalized include roots inside the package. |
| `[integration].config-name` | Required string for `cmake-config` | External CMake package configuration identity. |
| `[[exports]].name` | Required unique lowercase name | Public export selected by consumers. |
| `[[exports]].project-target` | Required for `native-vix`; forbidden for `cmake-config` | Native target named in the package's `vix.toml`. |
| `[[exports]].cmake-target` | Required for `cmake-config`; forbidden for `native-vix` | External CMake target name. |

The parser rejects unknown fields and source-specific fields placed in the wrong table. A package cannot quietly switch integration models by adding a second set of export fields. Repository and homepage URLs are declarations by the publisher, not a separate authentication authority for package acquisition.

## Package-local dependency fields

The optional `[[packages]]` tables describe dependencies of the package itself. A consumer resolving this package must include them in the same dependency graph as its own roots. Every entry has a project-local `alias` and `source`. For a Registry source, `registry`, `publisher`, `name`, and a `requirement` table with exactly one of `exact` or `compatible` are required. For a Git source, `repository` and a `revision` table with exactly one of `commit`, `tag`, or `branch` are required. The source-specific alternatives are exclusive; a Registry version is not a Git revision and a Git branch is not a Registry version.

These are the same syntactic requirement fields as [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Resolution records exact selected versions, commits, content digests, and graph edges in the consumer's lockfile. Package publication verifies the declared contract and content; it does not grant a mutable package URL authority over an already published version.

## Field path lookup

The Registry metadata entries are declarations bound to one immutable package version. Dependency selector tables use exactly one permitted selector; source-specific alternatives do not mix.

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-exports"></a>[`exports`](#field-exports) | array of tables | Required public package exports; each name maps to an integration target. |
| <a id="field-exports-cmake-target"></a>[`exports.cmake-target`](#field-exports-cmake-target) | string | CMake target selected by this export for `cmake-config` integration. |
| <a id="field-exports-name"></a>[`exports.name`](#field-exports-name) | string | Unique package-facing export name selected by consumers. |
| <a id="field-exports-project-target"></a>[`exports.project-target`](#field-exports-project-target) | string | Target in the package `vix.toml` for `native-vix` integration. |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required package grammar version `1`. |
| <a id="field-integration"></a>[`integration`](#field-integration) | table | Required integration model for package exports. |
| <a id="field-integration-config-name"></a>[`integration.config-name`](#field-integration-config-name) | string | CMake configuration name for `cmake-config` integration. |
| <a id="field-integration-include-roots"></a>[`integration.include-roots`](#field-integration-include-roots) | array of relative paths | Published, normalized include roots for `native-vix` integration. |
| <a id="field-integration-type"></a>[`integration.type`](#field-integration-type) | `native-vix` or `cmake-config` | Required choice of native target or external CMake export model. |
| <a id="field-package"></a>[`package`](#field-package) | table | Required package identity and optional Registry version metadata. |
| <a id="field-package-description"></a>[`package.description`](#field-package-description) | single-line string | Optional Registry version description, at most 240 bytes. |
| <a id="field-package-homepage"></a>[`package.homepage`](#field-package-homepage) | HTTP(S) URL | Optional Registry version homepage, at most 2048 bytes and without credentials. |
| <a id="field-package-keywords"></a>[`package.keywords`](#field-package-keywords) | array of strings | Optional Registry version search terms: at most 12 unique lowercase ASCII keywords of up to 32 bytes each. |
| <a id="field-package-license"></a>[`package.license`](#field-package-license) | SPDX expression string | Optional Registry version license expression, at most 256 bytes; legal applicability remains the publisher’s responsibility. |
| <a id="field-package-name"></a>[`package.name`](#field-package-name) | string | Required Registry package name; omitted for Git package identity. |
| <a id="field-package-publisher"></a>[`package.publisher`](#field-package-publisher) | string | Required Registry publisher namespace; omitted for Git package identity. |
| <a id="field-package-registry"></a>[`package.registry`](#field-package-registry) | string | Required logical Registry ID; omitted for Git package identity. |
| <a id="field-package-repository"></a>[`package.repository`](#field-package-repository) | HTTP(S) URL | Optional Registry version source repository link, at most 2048 bytes and without credentials. |
| <a id="field-package-source"></a>[`package.source`](#field-package-source) | `registry` or `git` | Required source model; determines which identity and metadata fields are accepted. |
| <a id="field-package-version"></a>[`package.version`](#field-package-version) | version string | Required immutable Registry version; Git identity instead follows repository and resolved commit. |
| <a id="field-packages"></a>[`packages`](#field-packages) | array of tables | Optional package-local transitive requirements. |
| <a id="field-packages-alias"></a>[`packages.alias`](#field-packages-alias) | string | Unique package-local alias used by this requirement. |
| <a id="field-packages-name"></a>[`packages.name`](#field-packages-name) | string | Registry package name for this requirement. |
| <a id="field-packages-publisher"></a>[`packages.publisher`](#field-packages-publisher) | string | Registry publisher for this requirement. |
| <a id="field-packages-registry"></a>[`packages.registry`](#field-packages-registry) | string | Logical Registry ID for this requirement. |
| <a id="field-packages-repository"></a>[`packages.repository`](#field-packages-repository) | string | Git repository locator for a Git requirement. |
| <a id="field-packages-requirement"></a>[`packages.requirement`](#field-packages-requirement) | table | Registry version selector: exactly one of `exact` and `compatible`. |
| <a id="field-packages-requirement-compatible"></a>[`packages.requirement.compatible`](#field-packages-requirement-compatible) | version string | Compatible Registry version selector. |
| <a id="field-packages-requirement-exact"></a>[`packages.requirement.exact`](#field-packages-requirement-exact) | version string | Exact Registry version selector. |
| <a id="field-packages-revision"></a>[`packages.revision`](#field-packages-revision) | table | Git revision selector: exactly one of `branch`, `tag`, and `commit`. |
| <a id="field-packages-revision-branch"></a>[`packages.revision.branch`](#field-packages-revision-branch) | string | Git branch selector, resolved to a commit when locking. |
| <a id="field-packages-revision-commit"></a>[`packages.revision.commit`](#field-packages-revision-commit) | full Git object ID | Exact Git commit selector. |
| <a id="field-packages-revision-tag"></a>[`packages.revision.tag`](#field-packages-revision-tag) | string | Git tag selector, resolved to a commit when locking. |
| <a id="field-packages-source"></a>[`packages.source`](#field-packages-source) | `registry` or `git` | Required acquisition source for this dependency. |

<a id="source-at-the-documented-revision"></a>

## Source code

- [TomlParser.cpp, which parses package manifest fields](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)

## Related documentation

- [Manifest reference](/docs/toolchain/manifests/)
