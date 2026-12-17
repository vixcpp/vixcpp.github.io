# Complete distributions and SDK discovery

A Vix.cpp 3.0 host archive is a relocatable directory tree, not an installation program. It contains the host's `bin/vix` (or `bin/vix.exe`), public native headers in `include/`, native libraries and CMake exports in `lib/`, SDK metadata and trust configuration in `share/vix/`, licenses and documentation in `share/`, and three isolated target SDKs in `target-sdks/`. The native CLI and SDK report the same version. Their origin is recorded in `share/vix/release-build-info.toml` and `share/vix/distribution/source.toml`.

The published set has Linux x86-64 GNU and ARM64 GNU `.tar.gz` files, Windows x86-64 MSVC `.zip`, and macOS Intel and Apple Silicon `.tar.gz` files. The signed release manifest gives the authoritative filename, URL, size, digest, host identity, and sequence for each. The final Vix 3.0.0 Linux x86-64 archive uses a distinct `-r2` outer filename so old and new bytes do not share an indistinguishable cached URL. Every 3.0.0 archive has the same software version despite that filename suffix.

### Managed runtime libraries in Vix 3.0.1

A Linux build that uses SDK-managed OpenSSL libraries needs the verified runtime libraries alongside its output. Vix 3.0.0 could omit the `.vix-runtime` bundle when SDK filenames and ELF runtime names differed. Vix 3.0.1 matches the verified SDK bytes to their runtime identities and publishes them for native project and standalone source builds. For example, distribute a Linux executable together with its generated `.vix-runtime` directory, then verify the libraries it loads after relocation. A system OpenSSL installation is not proof that the SDK-managed bundle was published. See [building a project](/docs/toolchain/commands/build/) and [release verification](/docs/installation/verification/).

<!-- version-history:managed-runtime:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="managed-runtime version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.0</td><td>Linux native project and standalone C++ builds using SDK-managed OpenSSL</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>A build could omit .vix-runtime when SDK filenames differed from ELF SONAMEs. The executable could fail to load or use an available system library instead.</td><td>The issue required a managed dynamic dependency; it did not affect every build or static library.</td></tr><tr><td>3.0.1</td><td>Linux ELF native and standalone runtime publication</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The Toolchain reads the verified SDK library SONAME, publishes the matching bytes under that runtime name, and checks SHA-256 identities and runtime receipts, including on cached builds.</td><td>The bundle must travel with the executable when relocated. The correction does not qualify arbitrary system libraries or change non-Linux runtime rules.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.0](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/SdkUsage.cpp) · [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/SdkUsage.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:managed-runtime:end -->

## Native SDK

The CLI locates the SDK alongside its own executable. `share/vix/native-sdk-usage.json` records the installed SDK's host architecture, compiler and ABI information, component include paths, compile definitions, library paths, link requirements, and component maturity. The native build planner uses these paths rather than guessing which libraries happen to be present. This also prevents a CLI extracted from one archive from silently consuming an unrelated older SDK merely because it is on `PATH`.

An application built against a shared library still needs that library and its own system runtime when executed away from the build environment. The archive carries the runtime dependencies chosen by its platform-specific packaging contract; it does not bundle a general compiler, system SDK, Android NDK, wasi-sdk, or every possible application dependency. [Installation](/docs/installation/) explains direct execution, and [verification](/docs/installation/verification/) explains how to authenticate the archive before use.

## Bundled target SDKs

The separate directories `target-sdks/android-arm64-v8a-api21/`, `target-sdks/android-x86_64-api21/`, and `target-sdks/wasm32-wasip2/` each contain target-specific headers, libraries, exports, and `share/vix/target-sdk.toml`. They are built and qualified independently before inclusion in the complete host archive. Their libraries must not be linked into native host targets. Moving the outer distribution keeps these directories beside the CLI; no later Vix component download is required to discover them.

A target SDK supplies Vix libraries for its stated ABI. It does **not** supply the external target compiler, linker, platform sysroot, or runtime. The release exercised cross-compilation with these bundled SDKs from the Linux x86-64 host archive. Equivalent cross-compilation from the other four host archives, and Android execution on physical devices, remain unverified. Select a supported target only when the corresponding external toolchain is installed.

## External CMake consumers

The distribution includes `lib/cmake/Vix/` exports for external CMake projects. This is an integration path for projects that already use CMake. A native `vix.toml` project uses the Vix Engine without CMake on the qualified Linux x86-64 default path. On the other published hosts, native manifests currently use a generated CMake compatibility backend and require CMake and Ninja. External CMake projects and graphs that require a CMake-config export also use a compatibility route. Keep these two workflows distinct when describing build prerequisites.

## Installation ownership and upgrade

A manually extracted tree is owned by the developer or external package manager that placed it there. It requires no Vix receipt and can coexist with another version in another directory. `vix upgrade` is experimental managed-installation functionality, not the update mechanism for every archive. It rejects an unmanaged tree and rejects unsupported managed paths before activation. To update a manual installation, verify a newer complete archive, extract it separately, test the CLI and SDK together, then change your own shell or package-manager selection.

## Source code

The links below document earlier distribution and SDK discovery sources. The version history above links to the published Vix 3.0.1 managed-runtime implementation.

- [NativeDevelopmentRuntime.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/NativeDevelopmentRuntime.cpp) selects the installed SDK and build backend.
- [VixCanonicalConfig.cmake.in](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/cmake/VixCanonicalConfig.cmake.in) declares SDK component discovery for CMake consumers.

## Related documentation

- [Downloads](/downloads/)
- [Installation](/docs/installation/)
- [Platform support](/docs/platforms/)
- [Native build system](/docs/toolchain/build-system/)
