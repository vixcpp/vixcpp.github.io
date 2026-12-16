# Keeping transport, security and protocol boundaries separate

A byte stream can carry application data without knowing its meaning. TLS can protect bytes without deciding the semantics of an HTTP message. HTTP can define request and response framing without authenticating a peer. Vix gives these responsibilities to [Network](/docs/domains/network/), [TLS](/docs/domains/tls/) and [HTTP](/docs/domains/http/) respectively. The separation makes it possible to reason about each contract before composing them.

```text
HTTP message semantics and framing
            ↓
TLS encryption and configured peer authentication (when selected)
            ↓
Network transport and byte transfer
```

The composition is conditional. HTTP over a plain Network transport does not gain encryption. A TLS handshake can establish encrypted communication without authenticating the intended endpoint if the caller's trust and reference identity policy do not require and complete that verification. A successful TCP connection establishes neither condition.

## Security gates at the TLS boundary

A secure client path needs a trusted authority, an expected peer identity, a completed handshake and verification result before application data is treated as authenticated. The network address, TLS server name and expected certificate identity are related but distinct values. A certificate chain can be valid under one trust anchor while naming a different service. The [TLS security model](/docs/domains/tls/) defines the public configuration and failure behavior.

Closure also crosses layers. TCP end-of-stream says that a transport stopped delivering bytes. It is not a TLS `close_notify` and does not establish authenticated protocol shutdown. The TLS implementation and caller must distinguish those outcomes where the public API makes them observable. A completed local write likewise does not prove that the peer application processed the data.

## Framing gates at the HTTP boundary

HTTP/1.1 reads a byte stream in which one transport read may contain part of a message or several messages. Framing rules, including body length and connection closure where applicable, determine where a message ends. A parser that accepts incremental input still may retain a complete body in memory before exposing it to the application; incremental parsing is not automatically body streaming. Limits on headers and bodies prevent one message from consuming unlimited parser storage, but they do not bound a server's total concurrent sessions.

HTTP-only use was designed as a distinct dependency path from HTTP over TLS. This matters to programs that do not need a cryptographic provider. The [HTTP parser](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) and [TLS configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) show where those responsibilities enter implementation.

Functional qualification exercised authentication failures, ordinary exchanges, partial transport input, interruption and selected platform builds. That evidence supports the documented subset, not an independent security audit, every HTTP specification feature, or universal platform behavior. Security requirements must be checked against the current [TLS](/docs/domains/tls/) and [HTTP](/docs/domains/http/) contracts for the configuration actually used.
