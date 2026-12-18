# Platform support and limitations

The current [Vix 3.0.2 release](/releases/v3.0.2/) publishes five **native host distributions**. Each archive was qualified on its designated CI runner and contains a matching CLI and SDK plus three target SDKs. This qualification does not establish operation on every operating-system version. An included target SDK is a compilation input, not a native host CLI for that target. [Vix 3.0.0](/releases/v3.0.0/) remains an accessible earlier release with its own archive identities and qualification record.

| Host | Published 3.0.2 archive | Qualification boundary |
| --- | --- | --- |
| Linux x86-64 GNU | Complete `.tar.gz` | Native archive extraction, relocation, CLI and SDK consumers on the qualified Linux runner. |
| Linux ARM64 GNU | Complete `.tar.gz` | Native ARM64 archive extraction, relocation, CLI and SDK consumers on the qualified Linux runner. |
| Windows x86-64 MSVC | Complete `.zip` | Native archive extraction, relocation, CLI and SDK consumers on Windows Server 2022. Earlier Windows versions were not established by this evidence. |
| macOS x86-64 Intel | Complete `.tar.gz` | Native Intel archive extraction, relocation, CLI and SDK consumers on the qualified macOS runner. Apple Developer ID signing, notarization, and browser-download Gatekeeper behavior remain unqualified. |
| macOS ARM64 Apple Silicon | Complete `.tar.gz` | Native ARM64 archive extraction, relocation, CLI and SDK consumers on the qualified macOS runner. The same Apple distribution limits apply. |

The current filenames and sizes come from the [published catalog](/downloads/), not this table. Linux x86-64 cross-compilation qualification exercised the included Android ARM64 API 21, Android x86-64 API 21, and WASI Preview 2 SDKs with appropriate external toolchains. Cross-compilation execution from the other four host archives has not yet been established. Android application execution on physical devices was not established by these release tests. WASI runtime behavior has its own narrower qualification; it should not be generalized to native process or network capabilities.

Vix Standard and the native Files, Process, Network, Concurrency, TLS, and HTTP Domains are included according to their documented component contracts. Individual operations may depend on the host operating system, compiler, permissions, external libraries, and runtime. Inclusion in the archive does not promote a component's experimental operations to stable status. The [Domain documentation](/docs/domains/) is authoritative for those boundaries.

On Linux x86-64, native Vix projects use the [Engine build planner](/docs/toolchain/build-system/) by default. The other published hosts currently use the generated CMake compatibility backend for native manifests. External CMake projects and native dependency graphs that explicitly require a CMake-config export also use a compatibility route and its external prerequisites. Automatic managed upgrades remain [experimental](/docs/toolchain/commands/upgrade/); archive-based installation and manual replacement do not depend on them.
