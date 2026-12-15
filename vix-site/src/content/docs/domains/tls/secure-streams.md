# Encrypted streams and transfer boundaries

After a successful handshake, [`send()`](/docs/reference/tls/types/tlschannel/#send) accepts a borrowed `span<const byte>` and [`receive()`](/docs/reference/tls/types/tlschannel/#receive) accepts a borrowed writable span. Keep either buffer allocated and unchanged in the relevant direction until terminal completion. An empty send succeeds without transmitting application bytes; an empty receive succeeds with count zero and says nothing about peer closure.

A successful nonempty `send()` means the TLS engine consumed the supplied plaintext and Network accepted the ciphertext emitted for that operation. It does not prove remote receipt, decryption, persistence or application processing. A successful `receive()` returns the actual plaintext byte count, which may be smaller than the requested buffer. TLS records and TCP writes are not application message boundaries. Define framing and enforce message-size limits at the application layer.

The current driver uses a 32 KiB bounded plaintext write buffer and per-channel ciphertext staging. One nonempty `send()` larger than 32 KiB returns [`resource_limit`](/docs/reference/tls/errors/resource_limit/); split larger application data into bounded operations, while retaining your own framing. The 64 KiB certificate-list setting is separate from this application-data limit. These finite internal buffers do not impose a global cap on channel count or application-owned accumulated data.

A TLS read can need TCP write progress, and a TLS write can need TCP read progress, as negotiated protocol state advances. The driver serializes OpenSSL calls, while Network owns readiness and child socket operations. Do not equate one application write with one TLS record or one socket write. A failed or cancelled send may have emitted ciphertext and no partial plaintext count is reported. Blind retry can duplicate application effects. A receive interrupted before a terminal backend failure may retain buffered state; the caller still needs to inspect the completion and keep all borrowed memory alive until it is terminal.

```text
application plaintext -> TLS record processing -> Network ciphertext stream
application message   -> application-defined framing across any number of reads
```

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
