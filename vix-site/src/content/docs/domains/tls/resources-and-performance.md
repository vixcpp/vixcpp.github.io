## TLS resources and performance {#resources-and-performance}

Each TLS channel owns protocol state, OpenSSL session state, bounded staging buffers and an exclusive Network transport. Creating a configuration loads trust or credentials and creates an OpenSSL context; copying its handle shares that context. A handshake consumes cryptographic work, certificate verification and network exchanges before application traffic starts. A large number of idle or slow channels can therefore consume resources even when no application data is being processed.

### Limits at different layers {#resources-and-performance--limits-at-different-layers}

| Layer | Current behavior | What it does not bound |
| --- | --- | --- |
| One nonempty [`send()`](/docs/reference/tls/types/tlschannel/#send) | Above 32 KiB of plaintext, the current implementation returns [`resource_limit`](/docs/reference/tls/errors/resource_limit/). | Total stream length or all application buffers. |
| TLS driver | Uses 32 KiB staging capacity for its bounded internal transfer buffers. | Every OpenSSL allocation or every session's total memory. |
| Configuration | Sets OpenSSL's certificate-list limit to 64 KiB. | All certificate-path processing or total process memory. |
| Network provider | Owns child socket operations and progression. | The application's connection count, queues or per-client work. |

These are implementation and provider settings where stated, not a promise that a complete process uses constant memory. The application must budget the number of listeners, channels, queued messages, borrowed buffers and simultaneous handshakes. A TLS send can wait on a peer that does not read; a handshake can wait on a peer that never completes it. Set operation deadlines, bound admission and retire abandoned connections. A deadline is not a global memory or CPU quota.

### Streaming without unbounded buffering {#resources-and-performance--streaming-without-unbounded-buffering}

Read a file in bounded chunks, then pass each chunk as a borrowed `std::span<const std::byte>` to `send()`. Observe that operation's terminal result before refilling the buffer. On reception, reuse a fixed-size writable buffer only after the receive operation is terminal, and write or process precisely the returned byte count. Track an application-defined total maximum, framing state and final integrity condition. TLS protects the transfer; it does not encrypt the stored file. A failed write can have partially affected the remote application, so resume only under a protocol with explicit offset or acknowledgment rules.

No public API promises allocation-free operation, a fixed throughput, fairness, lock-free execution or a maximum handshake latency. Measure with the actual provider, SDK, host and workload before setting resource policies.

### Source code {#resources-and-performance--source-code}

- [TLS driver buffer capacity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.hpp).
- [Configuration provider settings](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsConfig.cpp).

### Related documentation {#resources-and-performance--related-documentation}

- [Secure streams](/docs/domains/tls/#secure-streams)
- [Message framing](/docs/domains/tls/#message-framing)
- [Production considerations](/docs/domains/tls/#production-considerations)
- [Network resource limits](/docs/domains/network/#resource-limits)

### Specifications and external references {#resources-and-performance--specifications-and-external-references}

- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/)
