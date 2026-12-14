# Platform support and limitations

Platform support is a statement about a specific distribution, compiler, ABI, and capability, not a claim that all Vix.cpp interfaces behave identically everywhere. The current qualified native Engine default covers Linux x86-64 within its documented compiler and SDK identity constraints. Other native platforms retain their validated compatibility paths. Android NDK and WASI Preview 2 have distinct host capabilities and cannot inherit every native process, filesystem, or network promise.

TLS and HTTP are official integrated Domains. Their available operations and tested configurations are narrower than universal production readiness. Cross-compilation, external CMake-config packages, shared-library deployment, and host permissions require explicit configuration or qualification for each target environment.

The published 3.0.0 host distribution is Linux x86-64 GNU. Separate target SDKs cover Android arm64-v8a (API 21), Android x86-64 (API 21), and WASI Preview 2; they require an appropriate host compiler or cross toolchain. The current artifact list, sizes, signatures, and checksums are generated on [Downloads](/downloads/) from the published release. Source CI coverage on macOS and Windows is not a promise that a host distribution exists for either platform. Consult each Domain page for operation-specific limits.

| Platform | Current release artifact | Qualification boundary |
|---|---|---|
| Linux x86-64 GNU | Host distribution and optional installer | Published native Toolchain and SDK distribution; native Engine default qualified for the supported scope. |
| Linux arm64 | No published host distribution | Source and installed-consumer CI coverage does not supply a downloadable host archive. |
| macOS x86-64 and arm64 | No published host distribution | Source, SDK, and installer-contract CI coverage; building from source remains distinct from installing a published binary. |
| Windows x86-64 MSVC | No published host distribution | Source and SDK CI coverage; no current host installer or archive is published. |
| Android arm64-v8a and x86-64, API 21 | Target SDK archives | NDK cross-build qualification; no native host CLI or general Android runtime claim. |
| WASI Preview 2 | Target SDK archive | Cross-build and selected runtime capability qualification; no native host CLI. |

This table describes the 3.0.0 release. Its release workflow packages one Linux x86-64 host distribution, its installer, and the listed target SDKs. Qualification jobs on other operating systems do not publish host binaries. The [Downloads](/downloads/) catalog is the authority for what is currently published; future releases may add or remove artifacts without changing a platform's source-level capabilities.
