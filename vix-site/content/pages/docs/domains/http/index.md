# HTTP

HTTP is an integrated Vix Domain that owns HTTP/1.1 parsing, message boundaries, framing, and protocol exchanges over Network. HTTPS composes the same HTTP semantics with the TLS Domain. The protocol layer, rather than each application, decides where a request or response begins and ends.

The available server interfaces include bounded exchanges, persistent sessions, and incremental streaming within their documented policies. A persistent connection processes sequential HTTP/1.1 exchanges; a server must not assume that every client provides a complete request in one read. Unsupported or ambiguous framing should be rejected rather than silently guessed.

Applications using only HTTP do not need OpenSSL merely because HTTPS is available in the SDK. TLS authentication, closure, and runtime dependencies apply when HTTPS is selected. General production behavior still requires workload-specific validation; Domain integration alone is not a throughput or security certification.
