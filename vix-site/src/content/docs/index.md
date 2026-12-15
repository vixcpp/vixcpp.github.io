# Documentation

This is the entry point to the published Vix.cpp documentation. Use [Learn](/learn/) for a guided route through the programming model. Use the pages below for supported interfaces, command behavior, configuration formats, platform boundaries, and diagnostic identities.

The published material has different levels of detail. [Files](/docs/domains/files/) has conceptual chapters and an [individual API reference](/docs/reference/files/). Other Domains and Standard have maintained guides, while their symbol-level references are still being developed. The [coverage inventory](/docs/reference/coverage/) records that distinction; unpublished drafts are not public contracts.

## Getting started and installation

- [Install Vix](/docs/installation/) using a published host distribution and matching SDK.
- [Verify a release](/docs/installation/verification/) before using an archive in a development environment.
- [Migrate an existing setup](/docs/installation/migration/) with the documented version boundaries.
- [Run a first program](/learn/first-program/) from one C++ source file, then [create a native project](/learn/first-project/).

The [Downloads](/downloads/) page lists current release artifacts. The [Toolchain overview](/docs/toolchain/) explains how the installed CLI uses its SDK and an external C++ compiler.

## Standard

The [Standard overview](/docs/standard/) introduces the contracts shared across Domains. Read [results and errors](/docs/standard/results-errors/) for operations that can fail, [completion and cancellation](/docs/standard/completion-cancellation/) for operation lifetimes, and [time and deadlines](/docs/standard/time/) for clocks and timing constraints. [Input and output](/docs/standard/input-output/) and [arguments](/docs/standard/arguments/) cover ordinary program interaction. These are published guides; a full individual Standard API reference is not yet published.

## Domains

The [Domains overview](/docs/domains/) explains how each capability uses Standard contracts. Follow the relevant guide:

| Domain | Start here |
| --- | --- |
| Files | [Overview](/docs/domains/files/), [getting started](/docs/domains/files/getting-started/), and [individual API reference](/docs/reference/files/). |
| Process | [Process overview](/docs/domains/process/). |
| Network | [Network overview](/docs/domains/network/). |
| Concurrency | [Concurrency overview](/docs/domains/concurrency/). |
| TLS | [TLS overview](/docs/domains/tls/). |
| HTTP | [HTTP overview](/docs/domains/http/). |

The Files chapters cover paths, resource ownership, file and directory operations, failure effects, security considerations, and platform support. The other Domain routes currently publish overviews rather than equivalent individual references. Consult each page's stated platform and validation limits.

## Toolchain and command reference

The [Toolchain](/docs/toolchain/) creates and operates native C++ projects. [Build system](/docs/toolchain/build-system/) describes the native engine and compatibility backends. The [command index](/docs/toolchain/commands/) lists all published commands and [global options](/docs/toolchain/commands/global/).

For the main development workflow, read [`vix new`](/docs/toolchain/commands/new/), [`vix init`](/docs/toolchain/commands/init/), [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix dev`](/docs/toolchain/commands/dev/), [`vix test`](/docs/toolchain/commands/test/), and [`vix fmt`](/docs/toolchain/commands/fmt/). The [`vix add`](/docs/toolchain/commands/add/) page follows a dependency from declaration to a native build.

The currently published [`vix remove`](/docs/toolchain/commands/remove/), [`vix install`](/docs/toolchain/commands/install/), and [`vix update`](/docs/toolchain/commands/update/) pages are concise guides; their expanded command references are still being prepared. Use [`vix publish`](/docs/toolchain/commands/publish/) for package publication and [`vix upgrade`](/docs/toolchain/commands/upgrade/) for the qualified upgrade path.

## Project files and dependencies

The [manifest index](/docs/toolchain/manifests/) distinguishes project, package, lock, Registry, and plugin files:

- [`vix.toml`](/docs/toolchain/manifests/vix-toml/) declares a native project's targets and requirements.
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/) records its resolved package graph.
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) declares package exports and package-local requirements.
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/) configures logical Registry locations and trust.

[Dependency management](/docs/toolchain/dependencies/) explains Git and Registry sources, resolution, locked content, and target uses. The [Registry guide](/docs/toolchain/registry/) covers signed metadata, publication, trust, and lifecycle limits. [Distributions and SDK discovery](/docs/toolchain/distributions/) explains how the CLI finds matching components.

## API reference and diagnostics

The [reference entry](/docs/reference/) describes the published API coverage. The [Files API reference](/docs/reference/files/) provides individual function, method, type, enumeration, and error pages with source links. The [coverage inventory](/docs/reference/coverage/) maps released headers and CLI surfaces to their current documentation depth; a guide is not counted as a complete symbol reference.

The [diagnostic index](/docs/diagnostics/) links individual identities. [Classification](/docs/diagnostics/classification/) explains how evidence maps to those identities, and [presentation](/docs/diagnostics/presentation/) describes messages, notes, and source locations.

## Specifications and platforms

[Specifications](/docs/specifications/) identify normative and engineering material. [Platform support](/docs/platforms/) distinguishes published host distributions from target SDKs and from operations actually qualified on each platform. Read the platform section of a Domain or command before relying on behavior that depends on the operating system, compiler, SDK, or filesystem.
