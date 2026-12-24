## Provider, SDK and platform support {#provider-and-platform}

Vix delegates TLS cryptography, certificate path verification and record processing to OpenSSL. The Vix 3.0.2 build requires OpenSSL **3.5.9 or later in the 3.5 line** for this component. The `openssl` command used to create development certificates may have a different version from the libraries linked to an application. Maintain the deployed provider and its trust material as part of the application deployment.

Native `vix.toml` targets select `private = ["TLS"]` in `[targets.sdk]`. The installed SDK maps that public native component name to its retained `TLSExperimental` CMake component and `vix::tls_experimental` exported target. Native Vix development does not require a project CMake file. Existing external CMake consumers must request the actual `TLSExperimental` component and satisfy its OpenSSL discovery requirements. The static Vix TLS library depends publicly on Network and Standard; OpenSSL SSL/Crypto are linked dependencies. A Network-only target does not discover or link OpenSSL merely because TLS is installed. TLS does not require the Concurrency or HTTP Domain.

| Platform | TLS component and execution boundary |
| --- | --- |
| Linux x86-64 GNU | Complete host distribution includes TLS. The authenticated loopback example on this site was executed with the Vix 3.0.2 CLI. |
| Linux ARM64 GNU | Complete host distribution includes TLS. Earlier native engineering qualification covers TLS/HTTP in its stated scope; no ARM64 execution was performed for this documentation phase. |
| macOS Intel and Apple Silicon | Complete host distributions include TLS. Earlier native engineering qualification covers both architectures in its stated scope; no macOS execution was performed for this documentation phase. |
| Windows x86-64 MSVC | Complete host distribution includes TLS. Earlier native engineering qualification covers its stated scope; no Windows execution was performed for this documentation phase. |
| Android ARM64 and x86-64 target SDKs | The Vix 3.0.2 host archives contain Android target SDKs, but the TLS build gate excludes Android. This is not an Android TLS host distribution. |
| WASI Preview 2 target SDK | The TLS build gate excludes WASI. A bundled WASI target SDK does not imply native TLS capability. |

OpenSSL default verify locations and runtime library discovery depend on its packaging and the host. A relocated shared-library executable needs compatible OpenSSL runtime libraries available to the loader. The Vix CLI's native build integration selects libraries from its SDK, but distribution of the built program still requires runtime dependency management. The source's platform branches and a Linux loopback test do not establish equivalent trust stores, entropy, error text or cleanup behavior elsewhere. See the [TLS and HTTP qualification](/engineering/qualification/tls-http/) for its revision and test scope and the [release page](/releases/v3.0.2/) for published distributions.

### Source code {#provider-and-platform--source-code}

- [CMakeLists.txt](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/CMakeLists.txt)

### Related documentation {#provider-and-platform--related-documentation}

- [Guarantees and limitations](/docs/domains/tls/#guarantees-and-limitations)

### Specifications and external references {#provider-and-platform--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
