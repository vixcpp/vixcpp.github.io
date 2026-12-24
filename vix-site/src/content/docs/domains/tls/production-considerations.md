## Production considerations and limits {#production-considerations}

A long-running TLS program needs an explicit policy for trust anchors, certificate renewal, private-key access, handshake and I/O deadlines, session count, memory, unexpected closure and error reporting. The current public API does not hot-reload contexts, rotate certificates, automatically renew keys, impose a global session limit, retry exchanges or reconnect. Recreate configuration and new channels when trust or credentials change; established sessions retain their original context and negotiated state.

A handshake consumes CPU, memory and transport capacity before application authentication or authorization is complete. Set admission limits outside TLS, use deadlines appropriate to the application, and close failed channels. The driver uses bounded internal staging and a 32 KiB per-call plaintext send limit, but total memory grows with concurrent sessions and with application-owned buffers. OpenSSL certificate processing also has provider and configured limits. A successful test does not establish a universal memory or latency bound.

The client authenticates a server only when the expected identity and trust policy are correct. The server does not authenticate clients through this API. Certificate validity checks rely on the host clock; this API does not configure CRL/OCSP checks. It does not expose ALPN, custom cipher suites/groups, session resumption controls or TLS 1.3 early data. Provider support for any of these is not a Vix public capability. The application remains responsible for authorization, framing, replay-sensitive behavior, plaintext handling and safe logging.

The component is implemented and installed in the tested Linux SDK, but these local tests are not an independent security audit, FIPS validation, certification or blanket production qualification. Evaluate the documented contracts against your own threat model and platform. Keep Vix, OpenSSL and trust material maintained; preserve authentication failures rather than weakening verification to make a connection succeed.

### Source code {#production-considerations--source-code}

- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp)

### Related documentation {#production-considerations--related-documentation}

- [Resources and performance](/docs/domains/tls/#resources-and-performance)

### Specifications and external references {#production-considerations--specifications-and-external-references}

- [RFC 9325](https://www.rfc-editor.org/info/rfc9325/)
