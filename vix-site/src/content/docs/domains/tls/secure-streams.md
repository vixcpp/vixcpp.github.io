## Encrypted streams and transfer boundaries {#secure-streams}

After a successful handshake, [`send()`](/docs/reference/tls/types/tlschannel/#send) accepts a borrowed `span<const byte>` and [`receive()`](/docs/reference/tls/types/tlschannel/#receive) accepts a borrowed writable span. Keep either buffer allocated and unchanged in the relevant direction until terminal completion. An empty send succeeds without transmitting application bytes; an empty receive succeeds with count zero and says nothing about peer closure.

A successful nonempty `send()` means the TLS engine consumed the supplied plaintext and Network accepted the ciphertext emitted for that operation. It does not prove remote receipt, decryption, persistence or application processing. A successful `receive()` returns the actual plaintext byte count, which may be smaller than the requested buffer. TLS records and TCP writes are not application message boundaries. Define framing and enforce message-size limits at the application layer.

The current driver uses a 32 KiB bounded plaintext write buffer and per-channel ciphertext staging. One nonempty `send()` larger than 32 KiB returns [`resource_limit`](/docs/reference/tls/errors/resource_limit/); split larger application data into bounded operations, while retaining your own framing. The 64 KiB certificate-list setting is separate from this application-data limit. These finite internal buffers do not impose a global cap on channel count or application-owned accumulated data.

A TLS read can need TCP write progress, and a TLS write can need TCP read progress, as negotiated protocol state advances. The driver serializes OpenSSL calls, while Network owns readiness and child socket operations. Do not equate one application write with one TLS record or one socket write. A failed or cancelled send may have emitted ciphertext and no partial plaintext count is reported. Blind retry can duplicate application effects. A receive interrupted before a terminal backend failure may retain buffered state; the caller still needs to inspect the completion and keep all borrowed memory alive until it is terminal.

```text
application plaintext -> TLS record processing -> Network ciphertext stream
application message   -> application-defined framing across any number of reads
```

### Source code {#secure-streams--source-code}

- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp)

### Related documentation {#secure-streams--related-documentation}

- [Message framing](/docs/domains/tls/#message-framing)

### Specifications and external references {#secure-streams--specifications-and-external-references}

- [RFC 9846](https://www.rfc-editor.org/info/rfc9846/)
