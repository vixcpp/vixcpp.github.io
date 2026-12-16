# Qualifying TLS and HTTP as separate Domains

The TLS and HTTP engineering series followed a boundary that is important beyond any particular application: Network owns transport communication, TLS adds a security protocol and peer-authentication policy, and HTTP defines message semantics over a transport. The source work tested these layers both independently and in composition. HTTP-only consumption was exercised separately so the HTTP Domain would not acquire a cryptographic dependency merely by existing alongside TLS.

## Security and protocol gates

TLS qualification examined trust roots, certificate and reference-identity verification, protocol-version policy, handshake completion, encrypted transfer, transport ownership and close notification. An encrypted channel without successful intended-peer verification is a different security condition from an authenticated channel. A raw transport EOF is also different from an authenticated TLS close notification. The [current TLS security documentation](/docs/domains/tls/) defines the public conditions under which callers may rely on authentication.

HTTP qualification examined bounded HTTP/1.1 message parsing, framing, limits, partial transport input, client and server exchange, persistent sessions and interrupted transfers. A complete HTTP response frame can be observed independently of the later transport close. Incomplete framing remains an exchange failure. A message parser's ability to accept fragments is distinct from an application-visible streaming body API. The [current HTTP documentation](/docs/domains/http/) defines the supported subset and its limits.

The historical `vix3-tls-http-stable-completion.md` record was written while package targets still carried experimental names and identified gates before stable promotion. Later release records must be evaluated separately. The sequence of test campaigns is useful evidence for design review, but it cannot substitute for an independent security audit, full protocol compliance claim or universal production qualification. Platform results apply to the source revision and scenario recorded at the time.

Sources include the `http-tls-phase*` engineering series, `vix3-tls-http-stable-completion.md`, `vix3-http-session-streaming-foundations.md` and the [Vix 3.0.0 release qualification](/engineering/reports/vix-3-0-0-qualification/). This public synthesis omits private fixture details and operational security test procedures.

The audited [TLS configuration implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp) and [HTTP/1 parser](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) show the distinct provider and protocol responsibilities.
