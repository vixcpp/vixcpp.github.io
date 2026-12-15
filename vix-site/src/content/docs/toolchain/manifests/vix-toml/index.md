# `vix.toml`

`vix.toml` is a format-1 declarative native project description. It is not a CMake script or a shell program. The parser rejects unknown fields, wrong types, unsupported format versions, and invalid relationships. Developers edit this file; the Toolchain writes `vix.lock` after dependency resolution.

```toml
format = 1

[project]
name = "sample"
cxx-standard = "c++20"

[[targets]]
name = "sample"
kind = "executable"
sources = ["src/main.cpp"]

[[tests]]
name = "smoke"
target = "sample"
```

## Root and project fields

The root accepts only `format`, `project`, `packages`, `targets`, and `tests`. `format` must be the integer `1`. `[project].name` is required and nonempty. `[project].cxx-standard` is optional and may be `c++20` or `c++23`; a target may override it. The `targets` field is required, but `vix init` deliberately writes `targets = []` before sources are declared. A build requires at least one buildable target. `[[tests]]` is optional; each entry has a nonempty `name` and a `target` naming a declared executable. Test processes use the project root as their working directory.

## Targets and visibility

Each `[[targets]]` entry requires a unique nonempty `name` and `kind`: `executable`, `static`, `shared`, or `interface`. `sources` is an array of project-relative source paths. Compiled targets need at least one source; interface targets cannot declare compiled sources. A target's optional `cxx-standard` has the same allowed values as the project setting.

`[targets.includes]`, `[targets.uses]`, and `[targets.definitions]` group string arrays by `private`, `public`, or `interface` visibility. Includes name project-relative directories; `uses` names other project targets; definitions contain logical `NAME` or `NAME=value`, without a compiler `-D` or `/D` prefix. Private usage applies to the current target, public usage also propagates to consumers, and interface usage is consumer-facing. The validator restricts visibility by target kind and rejects self-dependencies, unknown targets, and cycles.

`[targets.sdk]` accepts `private` and `public` arrays of known SDK component names. A reusable target should declare what its public interface needs separately from its implementation needs. The installed versioned SDK metadata supplies component compile and link usage. Ordinary standalone source builds can discover available SDK components automatically; an explicitly configured target's declared dependency boundary remains meaningful.

`[[targets.package-uses]]` binds a package alias and export to one target with `package`, `target`, and `visibility` (`private`, `public`, or `interface` where valid). This relationship is necessary when multiple targets or exports make an automatic association ambiguous. A package root requirement alone does not mean every target links every export.

Source and include paths must be normalized, relative, and remain inside the project root after resolution, including through symbolic links. Sources must exist when a build requires them. This prevents a manifest from treating unrelated filesystem paths as project-owned inputs.

## Package requirements

Each optional `[[packages]]` entry has a unique `alias` and a `source` of `registry` or `git`. Registry requirements provide `registry`, `publisher`, `name`, and a `requirement` table with exactly one `exact` or `compatible` version. Git requirements provide `repository` and a `revision` table with exactly one `commit`, `tag`, or `branch`. The CLI validates identity and revision syntax, then resolves both sources into one graph.

```toml
format = 1

[project]
name = "consumer"

[[packages]]
alias = "math"
source = "registry"
registry = "vix"
publisher = "softadastra"
name = "math-utils"
requirement = { compatible = "1.2.0" }

[[targets]]
name = "consumer"
kind = "executable"
sources = ["src/main.cpp"]

[[targets.package-uses]]
package = "math"
target = "core"
visibility = "private"
```

The `package-uses` table belongs to the preceding `[[targets]]` entry. Keep TOML table scope in mind when editing a manifest; placing it after another target changes which target owns it. The [package guide](/docs/toolchain/dependencies/) explains resolution and locking.

## Field reference

The root accepts only the fields shown here. An omitted optional array has no entries; omitting `cxx-standard` selects C++20 in the qualified native planner.

| Field | Type and requirement | Meaning |
| --- | --- | --- |
| `format` | Required integer `1` | Selects the manifest grammar. |
| `[project].name` | Required nonempty string | Native project identity. |
| `[project].cxx-standard` | Optional `c++20` or `c++23` | Default language mode for targets. |
| `[[packages]]` | Optional array of tables | Root Git or Registry requirements. |
| `[[targets]]` or `targets = []` | Required array; an empty array can be parsed but cannot be built | The project's build targets. |
| `[[tests]]` | Optional array of tables | Each entry requires `name` and `target`, referring to an executable. |

Each target has the following fields. Visibility tables use string arrays named `private`, `public`, or `interface`, except `[targets.sdk]`, which accepts only `private` and `public`.

| Target field | Type and requirement | Meaning |
| --- | --- | --- |
| `name` | Required unique nonempty string | Target identity for Build, Run, Test, and relationships. |
| `kind` | Required `executable`, `static`, `shared`, or `interface` | Artifact and usage semantics. |
| `sources` | Array of project-relative strings; nonempty for compiled kinds | Translation units; an interface target cannot declare compiled sources. |
| `cxx-standard` | Optional `c++20` or `c++23` | Overrides the project language mode. |
| `[targets.includes]` | Optional visibility table | Project-relative include directories. |
| `[targets.uses]` | Optional visibility table | Names of other project targets. |
| `[targets.definitions]` | Optional visibility table | Logical `NAME` or `NAME=value` definitions. |
| `[[targets.package-uses]]` | Optional array; each requires `package`, `target`, and `visibility` | Binds one package alias and export to this target. |
| `[targets.sdk]` | Optional `private` and `public` arrays | Names of built-in SDK components. |

Executables accept `private` usage, interface targets accept `interface` usage for includes, definitions, target uses, and package uses, and static or shared libraries can use all three visibilities. An interface target declares public SDK requirements for its consumers. Unknown, duplicate, and conflicting SDK component names fail validation.

| Package field | Registry requirement | Git requirement |
| --- | --- | --- |
| `alias` | Required unique project-local name | Required unique project-local name |
| `source` | `registry` | `git` |
| `registry`, `publisher`, `name` | Required logical Registry and package identity | Not accepted |
| `requirement` | Required table with exactly one `exact` or `compatible` version | Not accepted |
| `repository` | Not accepted | Required Git locator |
| `revision` | Not accepted | Required table with exactly one `commit`, `tag`, or `branch` |

## Field path lookup

These paths follow the TOML table nesting. For generated lock entries, they describe what Vix records; they are not instructions to edit the file by hand.

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required grammar version `1`. |
| <a id="field-packages"></a>[`packages`](#field-packages) | array of tables | Optional root package requirements. |
| <a id="field-packages-alias"></a>[`packages.alias`](#field-packages-alias) | string | Required unique project-local dependency alias. |
| <a id="field-packages-name"></a>[`packages.name`](#field-packages-name) | string | Registry package name; required for Registry source. |
| <a id="field-packages-publisher"></a>[`packages.publisher`](#field-packages-publisher) | string | Registry publisher namespace; required for Registry source. |
| <a id="field-packages-registry"></a>[`packages.registry`](#field-packages-registry) | string | Logical Registry ID; required for Registry source. |
| <a id="field-packages-repository"></a>[`packages.repository`](#field-packages-repository) | string | Git repository locator; required for Git source. |
| <a id="field-packages-requirement"></a>[`packages.requirement`](#field-packages-requirement) | table | Registry version requirement; choose exactly one selector. |
| <a id="field-packages-requirement-compatible"></a>[`packages.requirement.compatible`](#field-packages-requirement-compatible) | version string | Compatible Registry requirement; exclusive with `exact`. |
| <a id="field-packages-requirement-exact"></a>[`packages.requirement.exact`](#field-packages-requirement-exact) | version string | Exact Registry version; exclusive with `compatible`. |
| <a id="field-packages-revision"></a>[`packages.revision`](#field-packages-revision) | table | Git revision selector; choose exactly one selector. |
| <a id="field-packages-revision-branch"></a>[`packages.revision.branch`](#field-packages-revision-branch) | string | Git branch to resolve; exclusive with `tag` and `commit`. |
| <a id="field-packages-revision-commit"></a>[`packages.revision.commit`](#field-packages-revision-commit) | full Git object ID | Exact Git commit; exclusive with `branch` and `tag`. |
| <a id="field-packages-revision-tag"></a>[`packages.revision.tag`](#field-packages-revision-tag) | string | Git tag to resolve; exclusive with `branch` and `commit`. |
| <a id="field-packages-source"></a>[`packages.source`](#field-packages-source) | `registry` or `git` | Required acquisition source; determines valid sibling fields. |
| <a id="field-project"></a>[`project`](#field-project) | table | Required native project description. |
| <a id="field-project-cxx-standard"></a>[`project.cxx-standard`](#field-project-cxx-standard) | `c++20` or `c++23` | Optional project default; native Engine uses C++20 when omitted. |
| <a id="field-project-name"></a>[`project.name`](#field-project-name) | nonempty string | Required project identity. |
| <a id="field-targets"></a>[`targets`](#field-targets) | array of tables | Required target array; `[]` parses but gives Build no target. |
| <a id="field-targets-cxx-standard"></a>[`targets.cxx-standard`](#field-targets-cxx-standard) | `c++20` or `c++23` | Optional per-target override of project language mode. |
| <a id="field-targets-definitions"></a>[`targets.definitions`](#field-targets-definitions) | table | Optional preprocessor definitions by visibility. |
| <a id="field-targets-definitions-interface"></a>[`targets.definitions.interface`](#field-targets-definitions-interface) | array of strings | Definitions propagated to consumers without compiling this target. |
| <a id="field-targets-definitions-private"></a>[`targets.definitions.private`](#field-targets-definitions-private) | array of strings | Definitions for this target only. |
| <a id="field-targets-definitions-public"></a>[`targets.definitions.public`](#field-targets-definitions-public) | array of strings | Definitions for this target and its consumers. |
| <a id="field-targets-includes"></a>[`targets.includes`](#field-targets-includes) | table | Optional include directories by visibility. |
| <a id="field-targets-includes-interface"></a>[`targets.includes.interface`](#field-targets-includes-interface) | array of paths | Include roots propagated to consumers. |
| <a id="field-targets-includes-private"></a>[`targets.includes.private`](#field-targets-includes-private) | array of paths | Include roots used by this target only. |
| <a id="field-targets-includes-public"></a>[`targets.includes.public`](#field-targets-includes-public) | array of paths | Include roots used here and propagated to consumers. |
| <a id="field-targets-kind"></a>[`targets.kind`](#field-targets-kind) | enumerated string | Required `executable`, `static`, `shared`, or `interface`. |
| <a id="field-targets-name"></a>[`targets.name`](#field-targets-name) | nonempty string | Required unique target name. |
| <a id="field-targets-package-uses"></a>[`targets.package-uses`](#field-targets-package-uses) | array of tables | Optional bindings from package alias to exported package target. |
| <a id="field-targets-package-uses-package"></a>[`targets.package-uses.package`](#field-targets-package-uses-package) | string | Required alias of a declared package. |
| <a id="field-targets-package-uses-target"></a>[`targets.package-uses.target`](#field-targets-package-uses-target) | string | Required export name in that package. |
| <a id="field-targets-package-uses-visibility"></a>[`targets.package-uses.visibility`](#field-targets-package-uses-visibility) | enumerated string | Required visibility of this package use. |
| <a id="field-targets-sdk"></a>[`targets.sdk`](#field-targets-sdk) | table | Optional built-in SDK component requirements. |
| <a id="field-targets-sdk-private"></a>[`targets.sdk.private`](#field-targets-sdk-private) | array of strings | SDK components needed by this target only. |
| <a id="field-targets-sdk-public"></a>[`targets.sdk.public`](#field-targets-sdk-public) | array of strings | SDK components propagated to consumers. |
| <a id="field-targets-sources"></a>[`targets.sources`](#field-targets-sources) | array of paths | Project-owned translation units; compiled target kinds require sources. |
| <a id="field-targets-uses"></a>[`targets.uses`](#field-targets-uses) | table | Optional names of other project targets by visibility. |
| <a id="field-targets-uses-interface"></a>[`targets.uses.interface`](#field-targets-uses-interface) | array of strings | Target requirements propagated to consumers. |
| <a id="field-targets-uses-private"></a>[`targets.uses.private`](#field-targets-uses-private) | array of strings | Target requirements used here only. |
| <a id="field-targets-uses-public"></a>[`targets.uses.public`](#field-targets-uses-public) | array of strings | Target requirements used here and propagated. |
| <a id="field-tests"></a>[`tests`](#field-tests) | array of tables | Optional registered test cases. |
| <a id="field-tests-name"></a>[`tests.name`](#field-tests-name) | nonempty string | Required test identity used by filtering and reports. |
| <a id="field-tests-target"></a>[`tests.target`](#field-tests-target) | string | Required name of an executable target to run as a test. |

<a id="source-at-the-documented-revision"></a>

## Source code

- [src/project/native/TomlParser.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)

## Related documentation

- [Manifest reference](/docs/toolchain/manifests/)
