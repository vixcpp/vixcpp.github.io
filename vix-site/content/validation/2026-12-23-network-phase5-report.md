# Phase 5 — Network documentation (internal working report)

Date: 2026-12-23. This file is internal validation material, not public documentation. The user authorized commit, push and deployment in the following turn.

## Reference release and inventory

- Published release: Vix 3.0.2, source tag `v3.0.2`, commit `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`. Installed CLI used for execution: `vix 3.0.2` on Linux x86-64. The `next` source checkout is at `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`; it was not used as proof of stable runtime behavior.
- Seven public Network headers: `Address.hpp`, `Endpoint.hpp`, `Errors.hpp`, `Operation.hpp`, `Provider.hpp`, `TcpConnection.hpp`, `TcpListener.hpp`. `Endpoint.hpp` is a convenience include; `Endpoint` is declared in `Address.hpp`.
- The structured inventory accounts for 86 public identities: 9 types (including `Operation<T>::Awaiter`), 52 members or fields, one free function template (`run<T>`), one enum with two enumerators, and 21 error identities. The 21 identities are `invalid_address`, `invalid_port`, `resource_exhausted`, `io_failure`, `close_failed`, `provider_in_use`, `timed_out`, `provider_stopped`, `permission_denied`, `address_unavailable`, `unsupported`, `connection_refused`, `connection_reset`, `connection_aborted`, `network_unreachable`, `host_unreachable`, `peer_closed`, `operation_in_progress`, `write_shutdown`, `address_in_use`, `transport_owned`. Their exact declarations and codes remain in the inventory and individual reference pages. `detail` machinery is not promoted to application API.
- The stable Network CMake target publicly links `vix::standard`; Process, Concurrency, TLS and HTTP are not its direct prerequisites. Source providers are selected for Linux, Android, macOS, Windows and WASI Preview 2 under the documented configuration constraints.

## Documentation architecture and changes

- Preserved all existing Network guide and reference routes and the generated listener-restart history. Added two bilingual conceptual routes: `/docs/domains/network/client-and-server/` and `/docs/domains/network/guarantees-and-limitations/` and their `/fr` counterparts. The Network conceptual section now has 17 English and 17 French pages.
- Reworked the Network overview as a Vix 3.0.2 entry page; added SDK, use-case and architecture context. Expanded address selection, framing policies, borrowed-buffer lifetime, simultaneous-operation explanations, security guidance and a troubleshooting table with concrete checks for Network identities. The new guarantees page separates transport promises from application protocol and resource policy.
- Replaced the getting-started example's assumption that one `receive()` returns the complete send. Its two-byte receive buffer forces at least three reads for a six-byte record. Cleanup operations are each invoked independently. The cancellation example's cleanup no longer short-circuits.
- Added a complete cooperative progression example with an application-owned coroutine result type. It uses two operations, explicit `poll()`, a shared deadline and terminal observation. The exceptional `poll()` failure path terminates deliberately, since unwinding started incomplete awaiters would violate their lifetime contract.
- Added a native two-target client/server project with actual `vix.toml`, independent executables, a system-assigned loopback port, bounded fixed-width reads, a common deadline per program and two verified terminal transcripts.
- Applied the existing shared API reference presentation model to Network pages; did not create a separate Network renderer. Pinned the Network inventory, source links and checker to the published tag. Preserved the 37 reference pages, member anchors, 21 permanent error pages and historical 3.0.0/3.0.1 links.
- Removed repetitive audit-style source footers from conceptual guides. The platform guide retains implementation links where they explain platform support. The reference continues to link to pinned declarations.
- Updated the sidebar, publication manifest, current-version classification, bilingual inventory and example evidence. The check now guards the exact rendered `Endpoint::create()` and `TcpListener::accept()` destinations in EN and FR, compares code and transcripts across languages, and pins the two-target project sources and transcripts.

## Execution evidence

- `getting-started`: compiled and ran with stable CLI; stdout `sample`, status 0.
- `addresses-and-endpoints`: compiled and ran; stdout `127.0.0.1 0 true true`, status 0.
- `cancellation-and-deadlines`: compiled and ran after cleanup correction; stdout `accept timed out: true cancelled: true provider held: true`, status 0. This covers a deadline failure, pre-cancelled accept and blocked provider shutdown; it does not establish a 30 ms wake-up guarantee.
- `providers-and-progress`: compiled and ran after its progress-failure correction; stdout `connected and accepted`, status 0. Uses `Provider::create_cooperative()` and explicit `poll()`.
- `client-and-server`: `vix build` succeeded for both targets. Observed server port 38819 (environment-dependent); `vix run client -- 38819` printed `Client received: pong`, and the server printed `Server received: ping`; both exited 0. Invalid client port printed `Invalid port` and exited 2. The documentation reproduces the actual terminal sessions, including measured compilation times, identified as variable.
- The short receive buffer validates accumulation across multiple reads. It does not claim that the OS split a single TCP segment or that all fragmentation patterns were exercised. No Windows, macOS, Android or WASI executable test was run in this workspace.

## Site and link validation

- Full site build: 1,420 pages generated, including 54 Network routes per language (17 conceptual, 37 reference).
- `npm run check`: all repository checks passed on the final validated build. This includes internal links and anchors, source paths, route publication, histories, search, sitemap, reference inventories, redirects and i18n. `npm run check:i18n` strict also passed: 710 English, 710 French, 0 missing/outdated.
- All 17 distinct GitHub source destinations used by Network returned HTTP 200 at the requested repository and revision. All 36 distinct line anchors were within their pinned files; symbol-page anchors were checked against adjacent source text. The local source-link checker verified paths against Git objects. This combines destination and subject checks rather than trusting status codes alone.
- The rendered EN and FR tutorial links for `Endpoint::create()` and `TcpListener::accept()` point to their Network reference anchors. Build/link check covers new and old routes; old listener-restart history still matches canonical data. The two newly added routes appear in navigation, search and sitemap with canonical language metadata.
- Headless Chrome captured and visually inspected Network overview at 1440×1000 and the French client/server page at 390×844. The existing responsive layout, navigation and content hierarchy rendered legibly. The optional analytics consent overlay was visible in these fresh-profile captures. Individual long code blocks were covered by the site's code-panel checks; no manual full-page mobile scroll audit was performed.
- `git diff --check` passed. The pre-existing local edit to `vix-site/public/assets/site.css` and the two earlier untracked phase reports were preserved.

## Technical findings and contract questions

1. **`Provider::shutdown()` error identity:** the stable `Provider.hpp` prose says active dependencies cause `operation_in_progress` (around line 436), while `Engine.cpp` returns `provider_in_use` when dependencies remain (around line 966). The tested listener-held shutdown returned `provider_in_use`. The public contract should reconcile header prose, implementation and reference. No Vix source was changed here.
2. **Failure of cooperative progress with active awaiters:** the public lifetime contract forbids destroying a started incomplete awaiter. If `poll()` fails before dependent operations terminalize, ordinary stack unwinding is unsafe. The example explicitly terminates on that exceptional path. Engineering should define whether and how an application may recover or retire pending operations after such a progress failure.
3. **Specification status:** no separate approved Network specification file was located in the source tree. Public headers and existing API references describe behavior, but an approved standalone normative contract for provider shutdown, progress failure and cross-platform arbitration should be identified or created through a separate specification process before further guarantees are made.
4. **Portability evidence:** Linux x86-64 stable execution supports the presented transcripts. Provider presence in other target builds does not prove identical runtime behavior, scheduling, native error classification or socket capability. These remain qualification tasks on macOS, Windows, Android and WASI Preview 2.
5. **Scope, not defects:** DNS, UDP, framing, authentication, encryption, automatic connection admission and a general scheduler are outside the public Network API in this release. The guides state these boundaries without promising future features.

## Publication

- Authorized commit: `bcb16c7` (`Document Vix Network domain for 3.0.2`) on `main`; 116 phase files were committed. The pre-existing `site.css` edit and earlier reports were excluded.
- Push to `origin/main` succeeded. GitHub commit status `Vercel` reports `success` for this commit; GitHub check runs `build`, `deploy` and `report-build-status` all completed with `success`.
- Public verification returned HTTP 200 and expected page content for the Network overview, the new client/server and guarantees guides in EN/FR, and the Endpoint reference. Canonical URLs and sitemap entries were present.

## Remaining engineering work

- Independent platform runtime qualification and any approved contract clarification belong to engineering work; the published docs distinguish them from confirmed Vix 3.0.2 behavior.
