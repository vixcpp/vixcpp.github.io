# Platform support and limitations

Platform support is a statement about a specific distribution, compiler, ABI, and capability, not a claim that all Vix.cpp interfaces behave identically everywhere. The current qualified native Engine default covers Linux x86-64 within its documented compiler and SDK identity constraints. Other native platforms retain their validated compatibility paths. Android NDK and WASI Preview 2 have distinct host capabilities and cannot inherit every native process, filesystem, or network promise.

TLS and HTTP are official integrated Domains. Their available operations and tested configurations are narrower than universal production readiness. Cross-compilation, external CMake-config packages, shared-library deployment, and host permissions require explicit configuration or qualification for each target environment.

The published 3.0.0 host distribution is Linux x86-64 GNU. Separate target SDKs cover Android arm64-v8a (API 21), Android x86-64 (API 21), and WASI Preview 2; they require an appropriate host compiler or cross toolchain. The current artifact list, sizes, signatures, and checksums are generated on [Downloads](/downloads/) from the published release. Source CI coverage on macOS and Windows is not a promise that a host distribution exists for either platform. Consult each Domain page for operation-specific limits.
