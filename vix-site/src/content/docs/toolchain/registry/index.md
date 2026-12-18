# Registry

The [official Vix Registry](https://registry.vixcpp.com/) is the public package catalog and publication service. A Registry package is identified by its logical Registry, publisher, and package name. The website helps developers discover packages; the Vix CLI resolves versions from authenticated Registry metadata and verifies acquired content against its recorded digest. A catalog page alone is not a trust anchor.

## Select and acquire a package

[`vix add`](/docs/toolchain/commands/add/) adds a root requirement to a native project's `vix.toml` and resolves it into `vix.lock`. With no explicit version, it selects the highest eligible stable release and records a compatible minimum. An `exact=<version>` selector requests one release, including a prerelease when explicitly named. [`vix install`](/docs/toolchain/commands/install/) checks the lock against the manifest, verifies locked content, and materializes it. [`vix build`](/docs/toolchain/commands/build/) constructs the package targets needed by the project.

The package's export name is distinct from its publisher/package identity and from the project's local alias. Attach an export to a target with [`[[targets.package-uses]]`](/docs/toolchain/manifests/vix-toml/#field-targets-package-uses) when Vix cannot infer an unambiguous association. The [dependency guide](/docs/toolchain/dependencies/) explains the graph and lock model.

## Routing, signature trust, and TLS

Vix 3.0.2 includes the official Registry's verified public recovery trust anchor in the CLI. A new installation authenticates the recovery-signed trust manifest and its authorized operational signing keys without a user-created [`registries.toml`](/docs/toolchain/manifests/registries-toml/). The initial operational key is not permanently pinned; authenticated key rotation and rollback checks remain in effect. Vix 3.0.1 required a manually configured key before official Registry acquisition. A key returned by an unauthenticated Registry response cannot establish its own trust.

For a private Registry or an explicit override, `registries.toml` connects a logical Registry ID to metadata locations and an authority. A `[[trusted-key]]` pins an Ed25519 signing key; an independently pinned `[[recovery-key]]` can authenticate signing-key transitions. Obtain custom public keys through an independently authenticated operator channel. A malformed user configuration fails rather than silently switching to the implicit official authority.

HTTPS certificate verification protects the connection to a Registry endpoint and checks its host identity. It is separate from Ed25519 verification of release metadata and SHA-256 verification of package content. On Linux, the Vix 3.0.2 CLI selects a readable system CA bundle when neither `SSL_CERT_FILE` nor `SSL_CERT_DIR` is configured. Explicit certificate settings retain precedence. A missing or unusable CA store fails closed; this behavior has not been qualified on every Linux distribution. Resolve certificate failures by correcting the endpoint or trusted CA chain, not by disabling verification. A valid TLS connection alone does not make a Registry signing key trustworthy.

<!-- version-history:linux-registry-ca:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="linux-registry-ca version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.1</td><td>Linux CLI with bundled OpenSSL, no certificate override, and build-time CA paths unavailable</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>Registry HTTPS authorization or acquisition could fail until the user selected a usable CA bundle with SSL_CERT_FILE.</td><td>The failure depended on the host trust-store layout; it did not disable TLS verification.</td></tr><tr><td>3.0.2</td><td>Linux CLI when neither SSL_CERT_FILE nor SSL_CERT_DIR is configured</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The CLI locates a readable system CA bundle before outbound HTTPS. Explicit certificate settings retain precedence.</td><td>A usable trusted store is still required. Untrusted chains and mismatched hostnames fail, and not every Linux distribution was qualified.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/main.cpp) · [Vix 3.0.2](https://github.com/vixcpp/cli/blob/15c38163654edce4d7616e5342d67db317cc3a9a/src/main.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:linux-registry-ca:end -->

## Version lifecycle

A published version normally participates in resolution. A deprecated version remains available with a warning. A yanked version is excluded from ordinary new selection; exact and locked behavior depends on the authenticated lifecycle policy. A revoked version is rejected once the client authenticates that state, even when the package object is cached and the lock still names it. A lock pins selection and content, not permanent permission to use a revoked release.

Online install refreshes relevant authenticated lifecycle metadata before accepting locked Registry content. Native build, run, and test also prepare their required package content and can fail before compilation or execution when the selected release is revoked. Offline operation cannot discover a revocation it has never received, but it still enforces authenticated revocation state already stored locally. [`vix update`](/docs/toolchain/commands/update/) can select another eligible release only if the declared requirement permits it; an exact pin may need deliberate editing. Review package changes and rebuild and test after a replacement.

An unknown package, a missing requested version, a package with only prereleases, and a revoked version are different conditions. The generic package diagnostic [`error[P0000]`](/docs/diagnostics/P0000/) can report each with a different message and notes. Build and run may wrap package preparation failures in [`error[B0000]`](/docs/diagnostics/B0000/) and [`error[R0000]`](/docs/diagnostics/R0000/). Read the accompanying evidence rather than treating a generic code as one cause.

## Publishing and authorization

[`vix publish`](/docs/toolchain/commands/publish/) prepares a package from `vix.package.toml`, computes its content ID, and requests Registry acceptance of one version. For interactive publication to the official Registry, the CLI starts a short-lived browser authorization. The publisher visits the [authorization page](https://registry.vixcpp.com/authorize), signs in if needed, reviews the publisher, package, version, and content digest, and explicitly approves or denies. The CLI waits for the decision and submits only after an approved one-use grant. Publisher permission is required; a matching repository name or account login alone is insufficient.

Automation uses a scoped Registry-issued token supplied outside source control. Package signing, content integrity, publisher authorization, and code safety are separate concerns. A successfully verified package has not thereby been audited for defects or suitability.

## Source code

- [PackageCommandRuntime.cpp: Registry routing, trust configuration, and release selection](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)
- [RegistryMetadataSource.cpp: Signed metadata and lifecycle verification](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryMetadataSource.cpp)
- [NativePackageInstallCommand.cpp: Online locked-version checks](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativePackageInstallCommand.cpp)
- [PackagePublication.cpp: Publication authorization and submission](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp)

## Related documentation

- [Official Vix Registry](https://registry.vixcpp.com/)
- [Dependencies](/docs/toolchain/dependencies/)
- [`registries.toml`](/docs/toolchain/manifests/registries-toml/)
- [`vix.lock`](/docs/toolchain/manifests/vix-lock/)
- [`vix add`](/docs/toolchain/commands/add/)
- [`vix install`](/docs/toolchain/commands/install/)
- [`vix publish`](/docs/toolchain/commands/publish/)
- [Diagnostics](/docs/diagnostics/)
