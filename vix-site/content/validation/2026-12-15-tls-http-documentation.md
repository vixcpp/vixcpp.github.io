# TLS and HTTP documentation engineering report

Audit date: 2026-12-15. This report records documentation evidence, not an independent security audit or release qualification.

## Revisions and environment

| Item | Audited value |
| --- | --- |
| Vix implementation | `vixcpp/vix` commit `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6` |
| Installed CLI | `vix 3.0.0-dev.127227c` (a different revision from the source checkout) |
| TLS provider in installed SDK | OpenSSL 3.5.9 |
| Validated host | Linux x86-64 |
| Website commits | `3d4965b` (Network and TLS), `a371d41` (HTTP) |

The Vix implementation was inspected and tested without modification. Public examples used the installed CLI and SDK; source tests used the audited checkout. These are separate validation paths.

## Documentation and API inventory

TLS has 14 conceptual/example Markdown pages and 23 API reference pages. Its inventory records three public headers (`TlsConfig.hpp`, `TlsChannel.hpp`, `Errors.hpp`) and 57 individual public identities: 6 types, 34 members, 2 enumerations, 4 enumerators, and 11 errors. The reference checker found no missing recorded identities, routes, or anchors. The conceptual material covers trust, peer identity, handshake, transport ownership, communication, shutdown, cancellation, deadlines, and limitations.

HTTP has 18 conceptual/example Markdown pages and 27 API reference pages. Its inventory records two public headers (`Http.hpp`, `Https.hpp`) and 89 individual public identities: 11 types, 66 members, 7 functions, and 5 errors. The reference checker found no missing recorded identities, routes, or anchors. The conceptual material covers messages, protocol framing, resource limits, sessions, streaming, transport and TLS composition, security, ownership, cancellation, deadlines, failure paths, and platform limits. The parser and serializer used internally are not public APIs.

The inventories are in `content/tls-api-inventory.json` and `content/http-api-inventory.json`. They record each published identity, declaration, route, header, and audited source revision. Reference checks are in `scripts/check-tls-reference.mjs` and `scripts/check-http-reference.mjs`.

## Validated examples and behavior

All three complete HTTP examples were rebuilt and executed with the installed Vix CLI after their final documentation edits. The plaintext HTTP peer, authenticated HTTPS peer, and persistent streaming responder all built with `vix build --quiet` and ran with `vix run`. The plaintext example also exercised the missing-Host rejection path. The HTTPS example used a disposable local CA and verified the expected DNS identity; key material stayed outside the website repository. The persistent example exercised request-head reading and chunked response writing. The corresponding example block hashes are in `content/validation/http-examples.json`.

The TLS documentation's authenticated local peer example was built and run with the installed CLI. It verified a trusted peer and rejected both an untrusted CA and a mismatched DNS identity. Its example hashes are in `content/validation/tls-examples.json`.

Source-side TLS Release tests passed 2/2. Source-side HTTP Release tests passed 5/5: protocol, public HTTP API, public HTTPS API, private exchange, and private TLS exchange. The HTTP interoperability suite passed 33/33 controlled local cases using independent curl and OpenSSL peers. The HTTP parser test passed 1/1 under AddressSanitizer and UndefinedBehaviorSanitizer. An initial interoperability invocation used a curl executable without the required `--tls-max` option; rerunning with the system curl completed all cases. No failure was suppressed or reclassified as a passing result.

The HTTP-only SDK consumer had no OpenSSL libraries in its dynamic link dependencies. The HTTPS consumer linked the installed SDK's `libssl.so.3` and `libcrypto.so.3`. This establishes dependency separation for the validated Linux SDK configuration, not every platform or linkage mode.

The website validation passed after the final HTTP edits: `npm run build` generated 516 pages, and `npm run check` validated 504 canonical published documentation routes, internal links, reference inventories, example evidence, and the existing website checks. `git diff --check` passed. Revision-pinned source destinations and all published internal links were checked.

## Established contracts and boundaries

- HTTP communication is implemented as HTTP/1.1. The parser recognizes some HTTP/1.0 input, but there is no complete public HTTP/1.0 communication mode. HTTP/2 and HTTP/3 are unsupported.
- The one-shot HTTP API buffers a body of at most 64 KiB and enforces a 128 KiB wire ceiling. The persistent server supports sequential exchanges and body operations in chunks of at most 16 KiB. These per-operation limits do not bound total application memory or session count.
- HTTP response status is protocol data, distinct from a failed Vix operation. An interrupted exchange can leave uncertainty about whether the peer processed a transmitted request.
- HTTPS requires configured trust and an expected peer identity. HTTP itself does not authenticate a peer. A complete framed HTTPS response can be returned before reciprocal TLS `close_notify` is confirmed; the documentation does not present this as authenticated bidirectional shutdown.
- HTTP requests, responses, and headers own their value data. Outgoing operations snapshot prepared data. Streaming reads borrow caller memory for the operation lifetime; streaming writes snapshot input. HTTP sessions and their transports require the documented ownership and completion discipline.
- No public HTTP connection pool, automatic redirect, retry, cookie jar, cache, general client-side persistent session, HTTP/2, HTTP/3, or application framework was found. TLS provider capability alone does not establish an exposed Vix feature.

## Defects, limitations, and unverified areas

The audited `Http.hpp` contains a stale comment saying that public streaming is not offered, although its persistent server streaming API is implemented. This is a source-comment defect; documentation follows the public declarations and tested behavior. No Vix implementation was changed.

Validation covered Linux x86-64 only. Windows, macOS, ARM64, Android, and WebAssembly runtime behavior was not established. The platform build gates were inspected, but source availability is not equivalent to successful runtime validation. Full integrated sanitizer coverage, ThreadSanitizer coverage, stress qualification, third-party security audit, and complete RFC compliance were not established. The source and installed CLI revisions differ, so CLI example results do not prove behavior of the audited source revision. Security-sensitive defect reproduction details, if any, do not belong in public documentation.

## Publication

Commits `3d4965b` and `a371d41` were pushed to `origin/main`. The production website subsequently served the new TLS and HTTP documentation routes, including `/docs/domains/http/`, `/docs/domains/http/getting-started/`, `/docs/domains/http/shutdown-and-closure/`, and `/docs/reference/http/`, with HTTP 200 and the pinned source revision visible in the generated pages.
