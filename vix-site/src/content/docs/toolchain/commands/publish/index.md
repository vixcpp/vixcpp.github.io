# `vix publish`

`vix publish` prepares the package in the current directory and submits one immutable version to its configured Registry. It reads `vix.package.toml` for the Registry identity, version, integration, exports, and package dependencies. It encodes the package tree as a canonical content object, computes its SHA-256 content ID, and submits the object and contract to the Registry. Publishing is distinct from pushing a Git repository: consumers acquire the Registry's selected content object and verify its signed metadata.

The [official Vix Registry](https://registry.vixcpp.com/) is the publication and package-discovery service. The [authorization page](https://registry.vixcpp.com/authorize) handles interactive approval. A reachable frontend does not establish that a particular publication attempt has succeeded; the CLI and Registry must confirm the new version.

The audited Vix checkout is `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`, with CLI source `076a8be52e91219d7ed5425770acf73f28750440`. The installed executable used for local validation was `vix 3.0.0-dev.127227c`, a different development revision.

## Command help

The installed executable returned:

```console
$ vix publish --help
Usage:
  vix publish

Publish the current Registry package described by vix.package.toml.
The official Registry uses browser authorization. Set VIX_REGISTRY_TOKEN for CI.
Private Registries may use publishing.toml and a configured token environment variable.
```

`vix publish` takes no positional package name or version argument. The package version is declared in `vix.package.toml`. The command has no public `--dry-run`, `--registry`, `--force`, or `--token` option. Global `--verbose` and `--quiet` are normalized by the CLI before dispatch; [global options](/docs/toolchain/commands/global/) describes their general handling. `vix publish` does not build or test the package first, so do that explicitly before publishing.

## Prepare a native package

A small, publishable native library can have this structure:

```text
sample/
├── include/
│   └── sample.hpp
├── src/
│   └── sample.cpp
├── vix.toml
└── vix.package.toml
```

**include/sample.hpp**

```cpp
#pragma once

int sample();
```

**src/sample.cpp**

```cpp
#include <sample.hpp>

int sample()
{
    return 1;
}
```

**vix.toml**

```toml
format = 1

[project]
name = "sample"

[[targets]]
name = "sample_core"
kind = "static"
sources = ["src/sample.cpp"]

[targets.includes]
public = ["include"]
```

**vix.package.toml**

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.0"

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

The package identity is logical Registry `vix` plus `example/sample`; `1.0.0` identifies the release. The export name `core` is what a consumer attaches to a target. `project-target` points to `sample_core` in `vix.toml`. `include-roots` identifies the directory containing public headers. The publisher must control the namespace and be authorized by the Registry; writing `publisher = "example"` does not grant that permission.

The CLI's publication preflight validates the package contract and include roots. The native build verifies that the C++ target actually compiles. Publication preflight itself does not establish that each export names a buildable target in the project. A successful quiet build returned status 0 with no output in the local validation:

```console
$ vix build --quiet
```

Publication preflight does not establish that exported targets build on other platforms. Review the package tree and run applicable builds and tests before submission.

## The package contract

[`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) is the distribution contract; [`vix.toml`](/docs/toolchain/manifests/vix-toml/) describes native targets for building the package. The parser rejects unknown fields and fields used with the wrong source or integration type.

| Field | Requirement and effect |
|---|---|
| [`format`](/docs/toolchain/manifests/vix-package-toml/#field-format) | Required integer `1`. |
| [`package.source`](/docs/toolchain/manifests/vix-package-toml/#field-package-source) | Must be `registry` for publication. A Git-source contract has no Registry release identity and is rejected by `publish`. |
| [`package.registry`](/docs/toolchain/manifests/vix-package-toml/#field-package-registry), [`publisher`](/docs/toolchain/manifests/vix-package-toml/#field-package-publisher), [`name`](/docs/toolchain/manifests/vix-package-toml/#field-package-name), [`version`](/docs/toolchain/manifests/vix-package-toml/#field-package-version) | Required Registry ID and release identity strings. |
| [`package.description`](/docs/toolchain/manifests/vix-package-toml/#field-package-description) | Optional one-line text, at most 240 bytes. |
| [`package.license`](/docs/toolchain/manifests/vix-package-toml/#field-package-license) | Optional SPDX expression, at most 256 bytes. It is a publisher declaration, not a license audit. |
| [`package.repository`](/docs/toolchain/manifests/vix-package-toml/#field-package-repository), [`homepage`](/docs/toolchain/manifests/vix-package-toml/#field-package-homepage) | Optional HTTP(S) URLs without embedded credentials, each at most 2048 bytes. |
| [`package.keywords`](/docs/toolchain/manifests/vix-package-toml/#field-package-keywords) | Optional array of up to 12 distinct lowercase identifiers, each at most 32 bytes. |
| [`integration.type`](/docs/toolchain/manifests/vix-package-toml/#field-integration-type) | `native-vix` or the external `cmake-config` integration. |
| [`integration.include-roots`](/docs/toolchain/manifests/vix-package-toml/#field-integration-include-roots) | Required normalized package-relative directory array for `native-vix`. Roots must exist and must not overlap or traverse symlinks. |
| [`exports.name`](/docs/toolchain/manifests/vix-package-toml/#field-exports-name) | At least one unique, lowercase package-facing export. |
| [`exports.project-target`](/docs/toolchain/manifests/vix-package-toml/#field-exports-project-target) | Native project target named by a `native-vix` export. |
| [`packages`](/docs/toolchain/manifests/vix-package-toml/#field-packages) | Optional transitive package requirements. |

For example, a later release may add optional descriptive metadata. This complete contract is valid for the same native layout after changing the version to `1.0.1`:

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"
description = "Small integer value library"
license = "MIT"
keywords = ["sample"]

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

The parser accepts description, SPDX license syntax, repository and homepage URLs, and keywords. Metadata is bound to a release. The Registry catalog exposes declared metadata when its server is available; it does not invent missing descriptions or licenses.

### Supported integration forms

A `native-vix` export can refer to an interface, static, or shared native target. The native package validation checks that the named target exists and is one of those library kinds. The local end-to-end publication and consumption test on this page used a static target. A shared target compiled in a separate local check and passed publication preflight. An interface-only project passed publication preflight, but `vix build --quiet` reported [`error[B0000]`](/docs/diagnostics/B0000/): `Native build failed` with the note `native project has no buildable targets`. Add a concrete buildable target or test the interface through a consumer when validating such a package. The parser also accepts a `cmake-config` contract with `config-name` and `cmake-target` exports, but that is an external CMake integration path; it requires a usable CMake package configuration for consumers. This page does not present it as an ordinary native build requirement. Neither integration type implies that the CLI preflight compiles every exported target before upload. A complete CMake integration contract accepted by the local publication preflight is:

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"

[integration]
type = "cmake-config"
config-name = "Sample"

[[exports]]
name = "core"
cmake-target = "Sample::core"
```

That check did not verify that a matching CMake configuration exists or that a consumer can build it. It is a manifest-shape example, not a published release.

A header-only native library uses an `interface` target in `vix.toml`, publishes its public include root, and maps an export to that target. A compiled library uses `static` or `shared` and declares its source files in `vix.toml`. Build and test all target types you publish. Platform-specific conditions belong in the native project and package source, subject to the actual manifest grammar; `vix.package.toml` has no general platform-compatibility claim that the Registry independently proves.

## Identity, versions, and ownership

Publisher and package names are lowercase ASCII letters, digits, and internal single hyphens. They cannot start or end with a hyphen or contain consecutive hyphens. The logical Registry ID may contain dot-separated valid components. The version has three numeric components with an optional prerelease suffix; leading zeroes in multi-digit numeric components are rejected. The client and server both validate identity and version. Consumers identify a Registry package as `publisher/package`, with the logical Registry selected separately where applicable.

The Registry server uses authenticated publisher namespaces. Publisher owners and maintainers can publish; other members cannot. Publisher creation and membership are managed through the Registry platform, not by editing a package manifest. The [official Registry](https://registry.vixcpp.com/) manages those permissions. Do not infer namespace ownership from a matching GitHub repository name.

A new version is a new publication. An existing version with identical content and contract reports up to date; an existing version with different content is rejected. The server does not overwrite the earlier release. The Registry has authorized lifecycle states such as deprecation, yank, and revocation; those do not replace the immutable content object. `vix publish` has no command option to withdraw or overwrite a version.

## What is included

Before network submission, the CLI recursively walks the package root, canonicalizes the resulting tree, and computes a content ID. It excludes every path component named `.git` or `.vix`. It includes other regular files, their executable bit, and permitted relative symbolic links. It rejects unsupported filesystem entries and symlink targets that escape the package root. For native include roots, symlink traversal and symlinks within those roots are rejected.

There is no general `.gitignore` rule or automatic secret-file filter in the audited publication collector. In particular, `vix.toml`, `vix.lock`, other hidden files, local configuration, test data, and unrelated regular files can enter the package object if they remain in the package root. This is why the package author must inspect the tree before publishing. Place credentials, private configuration, and unrelated material outside the publication root. The command exposes no public dry-run or archive-list option. The publication tests verified exclusion of `.git` and `.vix`, while preserving `vix.toml` and `vix.lock` in the prepared object.

The submitted request contains the Registry ID, publisher, package name, version, serialized contract, SHA-256 content ID, and Base64-encoded canonical package object. It uses HTTPS with redirect following disabled and TLS verification enabled. The Registry checks the bearer credential, identity and version, canonical object framing, its recomputed digest, and agreement between submitted and embedded package contracts. The server enforces configured publication size and publisher quotas. The target Registry enforces its own configured limits; check its current requirements rather than assuming a fixed upload maximum.

## Package dependencies

Add package requirements to `[[packages]]` in `vix.package.toml`. They describe what consumers must resolve; dependency source files are not bundled merely because a requirement is declared. The package's own `vix.lock` can be included as a regular file, but the consumer's resolver follows the published contract requirements and creates its own lock. The author's lock does not force downstream projects to use the author's selected transitive versions.

This complete contract declares a Registry dependency with a compatible selector while still exporting `core`:

```toml
format = 1

[package]
source = "registry"
registry = "vix"
publisher = "example"
name = "sample"
version = "1.0.1"

[[packages]]
alias = "other"
source = "registry"
registry = "vix"
publisher = "example"
name = "other"
requirement = { compatible = "1.0.0" }

[integration]
type = "native-vix"
include-roots = ["include"]

[[exports]]
name = "core"
project-target = "sample_core"
```

The parser accepts Registry requirements with `exact` or `compatible` version selection and Git requirements with `commit`, `tag`, or `branch` revision selection. A package export that uses a dependency must declare that alias in the package contract. A declared package may still be unavailable or incompatible when a consumer resolves it; publication does not guarantee future source availability. This dependency manifest passed the installed CLI's local publication preflight. It was not submitted, and `example/other` is not claimed to be a published package.

## Authorization and configuration

With no explicit `publishing.toml` and `registry = "vix"`, the CLI selects the official publication authority. In an interactive terminal without a token, it starts browser authorization, displays an HTTPS authorization URL and short code, and polls for approval for up to ten minutes. The authorization protocol supports approval, denial, expiry, and one-use grants. The authorization is bound to Registry, publisher, package, version, and content digest. The user must already have publisher permission; being signed in alone does not approve a release.

For CI, set `VIX_REGISTRY_TOKEN` in the process environment to a Registry-issued scoped token. Registry-issued tokens can have expiry and publisher/package scopes. Treat the raw value as a secret. The CLI does not write it to the package manifest. With `CI` set and no token, it refuses interactive authorization. Avoid printing tokens or placing them in source control. Browser cancellation, expiry, or denial leaves the release unpublished **unless** a later request was already accepted; after an uncertain network interruption, check the Registry before retrying.

For a private Registry, [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/) selects an HTTPS publication base and names a token environment variable:

```toml
format = 1

[registries.private]
endpoint = "https://registry.example"
token_env = "VIX_PRIVATE_REGISTRY_TOKEN"
```

That example shows the accepted configuration shape, not a working service at `registry.example`. `VIX_PUBLISH_CONFIG` overrides configuration discovery; otherwise the CLI uses `$XDG_CONFIG_HOME/vix/publishing.toml` when that variable is set, or `$HOME/.config/vix/publishing.toml` when it is not. An explicit but missing or invalid config is an error. If a config exists, it replaces the implicit official target selection, so it must contain the logical Registry declared by the package. [`registries.toml`](/docs/toolchain/manifests/registries-toml/) serves acquisition trust and metadata routing; it is separate from the publication target and credential source.

## Publish through browser authorization

After reviewing the package tree and running the applicable build and tests, run `vix publish` in the package root. With the official Registry selected and no noninteractive token, the CLI requests a short-lived authorization bound to the logical Registry, publisher, package, version, and content digest. It prints an HTTPS URL and short code, then polls for approval for up to ten minutes. The publisher opens the [official authorization page](https://registry.vixcpp.com/authorize), signs in if required, reviews the exact release details, and explicitly approves or denies the request. Signing in alone does not authorize publication; the account must have permission for the publisher namespace.

The CLI submits the prepared bytes only after receiving a one-use publication grant. Denial, expiry, cancellation, or an already consumed grant prevents that attempt from proceeding. After submission, treat the Registry's confirmation and version record as the evidence of publication. An interrupted response can leave acceptance uncertain; inspect the package's Registry page before retrying. An identical existing version may be reported as up to date, while a version with different content cannot overwrite the existing release.

For automation, use a Registry-issued, appropriately scoped `VIX_REGISTRY_TOKEN` supplied as a secret environment variable. With `CI` set, the CLI will not start interactive browser authorization without a token. Do not put tokens in `vix.toml`, `vix.package.toml`, shell transcripts, or source control. Private Registry endpoints and token environment-variable names are configured through [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/).

Once a version is accepted, consumers select it by `publisher/package` using [`vix add`](/docs/toolchain/commands/add/), verify signed Registry metadata, acquire content by digest with [`vix install`](/docs/toolchain/commands/install/), and build their native target. The author's lockfile does not force a downstream project's transitive selections. Check the published exports and version on the Registry before writing the consuming source; do not assume an example package identifier or version exists.

## Failure behavior

Publication validates the package root, `vix.package.toml`, identity, version, integration, exports, included files, and content before submission. Missing or malformed manifests, invalid names, absent include roots, unsupported Git-source publication contracts, and unavailable authorization produce [`error[P0000]`](/docs/diagnostics/P0000/) with a message identifying the failed precondition. An unsupported positional argument is [`error[A0000]`](/docs/diagnostics/A0000/). These generic diagnostic codes cover several publication failures; read the message and notes rather than treating the code as a single cause.

With `CI=1` and no publication token, a valid package reached authorization preflight but could not publish. The observed diagnostic was:

```console
$ vix publish
error[P0000]: interactive authorization is disabled in CI; configure a publication token
```

This failure occurs before upload and does not change project manifests. For a normal interactive session, complete browser authorization; for CI, configure a scoped Registry-issued token. TLS failures require correcting certificate trust, not disabling verification. Permission denial requires publisher authorization. A duplicate version with different content requires a new version, not a force option. If the request may have reached the Registry but the response was lost, check the version record before retrying; do not assume a lost response means rejection.

## Public options

| Option | Effect |
|---|---|
| [`--help`](#help) | Print command help; no package is submitted. |
| [`--verbose`](#verbose) | Include the submitted content ID in success output. |
| [`--quiet`](#quiet) | Suppress routine success output; failures still report diagnostics. |

### `--help`

`vix help publish` and `vix publish --help` print the public usage shown above. Help is handled before package preparation.

### `--verbose`

The global option increases command output. On successful publication, the command prints `Content sha256:...` in addition to the result line. It does not display credentials.

### `--quiet`

The global option suppresses routine progress and success messages. It does not change package bytes, authorization, or server acceptance. The implementation still presents failure diagnostics. Do not use quiet output as evidence that a publication succeeded; inspect the exit status and, when necessary, the Registry version record.

## Source code

- [PublishCommand.cpp — Public usage and dispatch](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/PublishCommand.cpp)
- [PackagePublication.cpp — Package preparation, authorization, and HTTPS submission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)
- [TomlParser.cpp — Package contract parsing and serialization](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/TomlParser.cpp)
- [Validation.cpp — Package identity, metadata, include roots, and exports](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/Validation.cpp)
- [Registry.cpp — Server publication and signed metadata update](https://github.com/vixcpp/registry-server/blob/f7709754aece49e0014bcde7d5dd914cf8b550a0/src/Registry.cpp)
- [PlatformAuthorizations.cpp — Browser publication grants](https://github.com/vixcpp/registry-server/blob/f7709754aece49e0014bcde7d5dd914cf8b550a0/src/PlatformAuthorizations.cpp)

## Related documentation

- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix update`](/docs/toolchain/commands/update/)
- [`vix build`](/docs/toolchain/commands/build/)
- [Dependencies](/docs/toolchain/dependencies/)
- [Registry](/docs/toolchain/registry/)
- [`vix.toml`](/docs/toolchain/manifests/vix-toml/)
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/)
- [`publishing.toml`](/docs/toolchain/manifests/publishing-toml/)
- [Diagnostics](/docs/diagnostics/)

## External resources

- [Official Vix Registry](https://registry.vixcpp.com/)
