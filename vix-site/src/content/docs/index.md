# Documentation

This is the entry point to the published Vix.cpp documentation. The current stable release is [Vix 3.0.2](/releases/v3.0.2/). Use [Learn](/learn/) for a guided route through the programming model. Use the pages below for public interfaces, command behavior, configuration formats, platform boundaries, and diagnostic identities. Pages that retain examples from earlier development builds identify those executions separately from current release behavior.

The published material has different responsibilities. [Standard](/docs/standard/) and each [Domain](/docs/domains/) explain programming concepts and behavior. The [API reference](/docs/reference/) documents public symbols individually. [Specifications](/docs/specifications/) state broader contracts where they exist. The [coverage inventory](/docs/reference/coverage/) records what has been audited; unpublished drafts are not public contracts.

## Getting started and installation

- [Install Vix](/docs/installation/) using a published host distribution and matching SDK.
- [Verify a release](/docs/installation/verification/) before using an archive in a development environment.
- [Migrate an existing setup](/docs/installation/migration/) with the documented version boundaries.
- [Run a first program](/learn/first-program/) from one C++ source file, then [create a native project](/learn/first-project/).

The [technical status terms](/docs/statuses/) explain behavior, qualification, and capability labels used in release and API tables.
The [project policies](/docs/project/) define version numbering, compatibility and maintenance separately from release history.

The [Downloads](/downloads/) page lists current release artifacts. The [Toolchain overview](/docs/toolchain/) explains how the installed CLI uses its SDK and an external C++ compiler.

## Standard

The [Standard overview](/docs/standard/) introduces the contracts shared across Domains. Read [results and errors](/docs/standard/results-errors/) for operations that can fail, [completion and cancellation](/docs/standard/completion-cancellation/) for operation lifetimes, and [time and deadlines](/docs/standard/time/) for clocks and timing constraints. [Input and output](/docs/standard/input-output/) and [arguments](/docs/standard/arguments/) cover ordinary program interaction. The [Standard API reference](/docs/reference/standard/) documents the audited public identities.

## Domains

The [Domains overview](/docs/domains/) explains how each capability uses Standard contracts. Follow the relevant guide:

| Domain | Start here |
| --- | --- |
| Files | [Concepts](/docs/domains/files/) and [API reference](/docs/reference/files/). |
| Process | [Concepts](/docs/domains/process/) and [API reference](/docs/reference/process/). |
| Network | [Concepts](/docs/domains/network/) and [API reference](/docs/reference/network/). |
| Concurrency | [Concepts](/docs/domains/concurrency/) and [API reference](/docs/reference/concurrency/). |
| TLS | [Concepts](/docs/domains/tls/) and [API reference](/docs/reference/tls/). |
| HTTP | [Concepts](/docs/domains/http/) and [API reference](/docs/reference/http/). |

Each Domain has its own execution, ownership and platform limits. Consult the relevant conceptual chapter before relying on an API reference in a concurrent, long-running or security-sensitive program.

## Toolchain and command reference

The [Toolchain](/docs/toolchain/) creates and operates native C++ projects. [Build system](/docs/toolchain/build-system/) describes the native engine and compatibility backends. The [command index](/docs/toolchain/commands/) lists all published commands and [global options](/docs/toolchain/commands/global/).

For the main development workflow, read [`vix new`](/docs/toolchain/commands/new/), [`vix init`](/docs/toolchain/commands/init/), [`vix build`](/docs/toolchain/commands/build/), [`vix run`](/docs/toolchain/commands/run/), [`vix dev`](/docs/toolchain/commands/dev/), [`vix test`](/docs/toolchain/commands/test/), and [`vix fmt`](/docs/toolchain/commands/fmt/). The [`vix add`](/docs/toolchain/commands/add/) page follows a dependency from declaration to a native build.

Use [`vix remove`](/docs/toolchain/commands/remove/), [`vix install`](/docs/toolchain/commands/install/), and [`vix update`](/docs/toolchain/commands/update/) to manage declared dependencies. Use [`vix publish`](/docs/toolchain/commands/publish/) for package publication and [`vix upgrade`](/docs/toolchain/commands/upgrade/) for the qualified upgrade path.

## Project files and dependencies

The [manifest index](/docs/toolchain/manifests/) distinguishes project, package, lock, Registry, and plugin files:

- [`vix.toml`](/docs/toolchain/manifests/vix-toml/) declares a native project's targets and requirements.
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/) records its resolved package graph.
- [`vix.package.toml`](/docs/toolchain/manifests/vix-package-toml/) declares package exports and package-local requirements.
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/) configures logical Registry locations and trust.

[Dependency management](/docs/toolchain/dependencies/) explains Git and Registry sources, resolution, locked content, and target uses. The [Registry guide](/docs/toolchain/registry/) covers signed metadata, publication, trust, and lifecycle limits. [Distributions and SDK discovery](/docs/toolchain/distributions/) explains how the CLI finds matching components.

## API reference and diagnostics

The [reference entry](/docs/reference/) leads to individual function, method, type, enumeration and error pages for Standard and every published Domain. The [coverage inventory](/docs/reference/coverage/) maps audited headers and CLI surfaces to their current documentation depth.

The [diagnostic index](/docs/diagnostics/) links individual identities. [Classification](/docs/diagnostics/classification/) explains how evidence maps to those identities, and [presentation](/docs/diagnostics/presentation/) describes messages, notes, and source locations.

## Specifications and platforms

[Specifications](/docs/specifications/) identify normative and engineering material. [Platform support](/docs/platforms/) distinguishes published host distributions from target SDKs and from operations actually qualified on each platform. Read the platform section of a Domain or command before relying on behavior that depends on the operating system, compiler, SDK, or filesystem.
