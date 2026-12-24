# Concurrency documentation phase — internal validation report

Date: 2026-12-24. This report is an engineering record, not public documentation.

## Reference and scope

- Published version: Vix 3.0.2; source tag `v3.0.2`, commit `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`. The installed CLI used for examples reported `vix 3.0.2`. Concurrency source files in the local checkout matched the published tag.
- Public headers: `<vix/concurrency.hpp>` and `<vix/concurrency/ExecutionResource.hpp>`. Public namespace: `vix::concurrency`; error identities: `vix::concurrency::errors`, domain `vix.concurrency`.
- The pinned inventory records 59 public identities: 7 types (`ExecutionResource`, `ExecutionResource::Options`, `WorkHandle<T>`, `WorkContext`, `WorkOptions`, `ReadySubscription`, `NotificationRegistration`), 22 method/member entries, 4 constructor entries, 4 operator entries, 3 destructor entries, and 19 error identities. It records no Concurrency free function or enum. Some constructor/operator entries group overloads on a single permanent anchor; deleted operations and template constraints are described on their type pages. Implementation-only `detail` symbols are excluded.
- Source examined: public headers, native and WASI providers, approved `CONCURRENCY_CONTRACTS.md`, implementation plan, build configuration, tests, Standard dependencies and installed SDK. The source repository was not modified.

## Documentation architecture and coverage

- Preserved all 10 historical conceptual routes and their old section anchors. Added 5 conceptual routes per language: work and results, notifications, memory and resources, guarantees and limitations, and practical examples. This is 10 new EN/FR guide files and 20 revised historical EN/FR guide files. Navigation groups execution, work, capacity, cancellation, ownership, notifications, practical examples and reference without exposing every API member in the conceptual sidebar.
- Revised the 29 existing reference pages per language (58 files): 7 type pages, 19 individual error pages, 3 index pages. The index links to members and the common reference formatter presents header, declaration, applicable contract sections, examples, related links and source in the same layout used by other Domains. Existing routes and method anchors remain. Reference links and inventory now point to the published 3.0.2 revision.
- The guides explain admission and bounded capacity, callable normalization, one-shot completion, cancellation and deadlines, notification ownership and errors, memory visibility, thread safety restrictions, shutdown quiescence, platform availability and interoperability with Standard and Files. The overview is a portal with the seven public types and the execution model.
- English and French have the same routes, signatures, code, transcripts, guarantees and limitations. The strict i18n inventory marks all 44 Concurrency routes per language reviewed and verified.

## Executable evidence

- 16 unique standalone C++ programs and one complete native project with `vix.toml` were compiled and run on Linux x86-64 using Vix 3.0.2. Their source and observed terminal transcript hashes are recorded in `content/validation/concurrency-examples.json`; the Concurrency check verifies those hashes against both languages. The native project was built with `vix build` and run with `vix run`.
- Scenarios include ordinary and noncopyable values, `Result` and `Completion` returns, copied handles and one-shot consumption, `void`, Files composition, capacity refusal, nonblocking observation, pending and running cancellation/deadlines, notification invocation/deactivation/failure, caught worker exceptions, synchronized state and observation after shutdown. Controlled synchronization establishes scheduling-sensitive cases; the pending and running deadline examples and the capacity example were each rerun four times with bounded execution. The Files example was run again to verify its documented pre-existing-file failure without overwriting data.
- The published transcripts are host observations. Other supported targets were not runtime-qualified in this phase. The programs do not establish absence of all possible data races or universal scheduling behavior.

## Validation results

- `npm run build`: passed; 1430 generated pages.
- `npm run check`: passed, including link/anchor and pinned-source checks, publication, redirects, search/sitemap, API inventory, code panels and ordinary i18n. It reported 59 Concurrency identities, 29 reference pages and 16 standalone example records.
- `npm run check:i18n`: passed, with 715 EN and 715 FR routes, 0 missing and 0 outdated.
- `git diff --check`: passed.
- Native Concurrency CMake Release build: passed, including the exception-disabled compile target. `vix_concurrency_execution_resource_test`: passed, then passed 10 consecutive reruns (`ctest --repeat until-fail:10`). These are focused source tests, not cross-platform qualification.
- Six unique external GitHub URLs added or used in the Concurrency guides returned HTTP 200 in direct HEAD checks. Pinned source paths were also resolved against local Git objects. The full site's pinned-source check notes two unrelated historical CLI revisions unavailable locally.
- Rendered EN WorkHandle reference at desktop width and FR Concurrency overview at mobile width in headless Chrome. Header, navigation, signature/code presentation and responsive layout were visible. This was a representative visual review, not a screenshot audit of every generated page.
- Existing routes and new routes passed the site's link, redirect, navigation, canonical/alternate, search and sitemap checks. No external destination remained unverified for the Concurrency changes.

## Contract and platform limits

- Native provider selection exists for Linux, macOS, Windows and supported Android targets; WASI Preview 2 selects a provider whose resource creation returns `execution_unavailable`. Only Linux x86-64 had runtime tests for this phase. Source presence and compilation are not evidence of equivalent runtime behavior on the other targets.
- Exception-disabled source compilation passed, but runtime failure of native thread creation with an exception-disabled C++ Standard Library was not qualified. The documentation states this limit rather than promising recovery.
- Worker scheduling, fairness, fixed deadline observation latency, hard real-time progress and memory bounds for captures/results are not public guarantees. No defect requiring a source change was established during this documentation phase.
- Several specialist cases are described by contracts and focused tests without a separate user-facing full program for every item in the requested scenario list. The 16 standalone programs and one native project cover the principal observable paths; additional independent examples, especially notification exception and every prohibited reentrance context, would require separate controlled test harnesses. They were not represented with fabricated terminal output.

## Local work and publication

- The pre-existing user edit to `vix-site/public/assets/site.css` and the three pre-existing Files, Process and Network reports were preserved and are unrelated to this phase.
- The validation above preceded publication. The subsequent commit, push and automatic deployment status are recorded in Git and the deployment provider rather than assumed by this report.
