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

## Source at the documented revision

[src/project/native/TomlParser.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp).
