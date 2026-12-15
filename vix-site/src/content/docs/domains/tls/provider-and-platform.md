# Provider, SDK and platform support

Vix delegates TLS cryptography, certificate path verification and record processing to OpenSSL. The audited source requires OpenSSL **3.5.9 through versions below 3.6** to build the component. The installed Linux SDK used for these examples contains OpenSSL **3.5.9**. The system's `openssl` command used to generate disposable certificates may be a different version; it is not evidence for the linked runtime provider. Update the deployed cryptographic libraries according to the SDK's supported range and security maintenance policy.

Native `vix.toml` targets select `private = ["TLS"]` in `[targets.sdk]`. The installed SDK maps that public native component name to its retained `TLSExperimental` CMake component and `vix::tls_experimental` exported target. Native Vix development does not require a project CMake file. Existing external CMake consumers must request the actual `TLSExperimental` component and satisfy its OpenSSL discovery requirements. The static Vix TLS library depends publicly on Network and Standard; OpenSSL SSL/Crypto are linked dependencies. A Network-only target does not discover or link OpenSSL merely because TLS is installed. TLS does not require the Concurrency or HTTP Domain.

| Platform | Source/build boundary | Evidence in this review |
| --- | --- | --- |
| Linux x86-64 | TLS component and OpenSSL 3.5.9 installed in the selected SDK. | Native two-process loopback and focused source tests executed. |
| macOS and Windows | Build configuration admits these Network providers when matching OpenSSL is available. | Source paths inspected; no runtime security qualification performed here. |
| Android, WASI, browser WebAssembly | TLS CMake gate rejects these targets in the audited source. | Unsupported by this component. |

OpenSSL default verify locations and runtime library discovery depend on its packaging and the host. A relocated shared-library executable needs its OpenSSL runtime libraries available to the loader. The Vix CLI's native build integration selects libraries from its SDK, but distribution of the built program must include or depend on compatible runtime libraries according to the target platform. The source's platform branches and a passing Linux test do not establish equivalent trust stores, entropy, error text or cleanup behavior elsewhere.

## Source code

- [TLS configuration declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsConfig.hpp) — client and server options and context handles.
- [TLS channel declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/TlsChannel.hpp) — transport association and secure stream operations.
- [Configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) — validation, trust loading, version bounds and OpenSSL context setup.
- [Channel implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp) — handshake, I/O, cancellation and shutdown orchestration.
- [OpenSSL driver](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp) — provider calls and verification classification.

## Related documentation

- [TLS overview](/docs/domains/tls/)
- [TLS API reference](/docs/reference/tls/)
- [Network Domain](/docs/domains/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Diagnostics](/docs/diagnostics/)

## Specifications and external references

- [TLS 1.3, RFC 9846](https://www.rfc-editor.org/info/rfc9846/) — current TLS 1.3 specification; it supersedes RFC 8446 and RFC 5246.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/) — identity concepts; Vix exposes a narrower DNS/IP policy.
- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — provider behavior. Vix exposes only the configuration documented here.
