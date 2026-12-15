# Dependencies and lockfiles

C++ dependencies exist at several different levels. A project may depend on another Vix package, on a public native library such as a system SDK, or on an operating-system capability that cannot be downloaded as a package at all. A complete build description should distinguish those levels instead of giving readers an instruction like “install a header” and assuming the required symbols and runtime provider will appear automatically. Vix uses explicit dependency commands and a `vix.lock` record to support repeatable package resolution within the admitted toolchain.

## Add, install, update and remove

`vix add` records a dependency according to the project's configured package authority and resolution rules. `vix install` materializes the dependencies recorded by the lockfile; it does not have Vix2's historical global SDK-uninstall meaning. `vix update` resolves newer versions and changes the recorded resolution under the current package policy, while `vix remove` removes a dependency from the project. These commands serve different intents, so a reproducible CI job should not automatically run `update` when it means “install the versions already resolved by this project.”

```bash title="Terminal — package workflow"
vix add publisher/package
vix install
vix update
vix remove publisher/package
```

The identifier `publisher/package` is illustrative; it is **not** a claim that this package exists in the configured Registry. Successful resolution depends on the actual package authority, credentials, configured sources and package metadata. Public indexing and discoverability are separate service behaviors and must not be inferred merely because an author can submit a package. In CI, record the project manifest and lockfile state, not merely the last `vix add` command that happened to run.

## External C/C++ and system dependencies

Many useful native capabilities ultimately depend on vendor libraries or SDKs installed for the target OS. Those dependencies must be described separately from the portable concepts taught in a Domain chapter. For instance, a future PostgreSQL integration could specify a client capability in its conceptual description, then link from this section to system-specific provider requirements; copying `sudo apt install` into the conceptual API reference would confuse a Linux package command with a portable programming contract. At the time of this documentation, the stable Domain set does not include a Vix Data or PostgreSQL Domain.

## Resolution is not runtime permission

A lockfile can help reproduce what was selected, but it cannot open a directory that the WASI host has denied, grant Android network permission or make a Windows-only native interface exist on Linux. Similarly, a package selected for one architecture may not have an artifact usable with another ABI or C++ runtime. Treat target capability, package availability and system-library presence as separate checks. The [Projects overview](/docs/projects), [Portability](/docs/portability) and [Provider architecture](/docs/internals/providers) explain how these boundaries fit together.
