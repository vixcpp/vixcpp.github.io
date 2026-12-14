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
