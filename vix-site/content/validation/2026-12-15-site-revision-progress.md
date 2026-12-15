# Website revision engineering progress report

Date: 2026-12-15. **Status: published-page revision and local validation complete; external-link retrieval gate blocked.** This append-only progress log preserves intermediate checkpoints, including statements that were pending when written. The current status is in `2026-12-15-site-revision-final.md`; the page-by-page state is in `2026-12-15-site-revision-checklist.md`.

## Sources and scope

- Website starting revision: `26cd1f2269df83c38fae7a00c796b96edb98ecf1`.
- Vix source audited for the edits in this pass: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.
- Installed CLI: `vix 3.0.0-dev.127227c`; it differs from the audited source revision.
- Inventory: 504 published technical/learning pages, 12 general website Markdown pages, and 36 unpublished drafts. The published reference tree has 329 Markdown pages.
- The website worktree was clean at the start. The unrelated changes and untracked files in the Vix source checkout were left intact.

## Work completed in this pass

The website source, publication manifest, navigation generator, link checks, existing engineering reports, public header inventory, and installed CLI help were inspected. A persistent checklist now lists each stage and every page individually. No page has been marked fully reviewed merely because it exists or passed a build.

Thirteen TLS/HTTP/Network public struct pages now display their actual public definitions instead of forward declarations. Their fields and defaults were compared with the audited headers. Three TLS and three HTTP reference pages gained focused usage fragments. Five HTTP value-reference paragraphs were corrected where generic ownership prose described members that the type does not have. The TLS configuration chapter now shows client reference identity, CA selection, SNI, version bounds, and server certificate/key configuration as separate fragments. Three TLS class references now show their complete public interface as an explicit excerpt, with private state omitted, and have focused fragments. Two Concurrency option references now include their public definitions and compiled fragments. Two Standard clock references now display public interface excerpts and compiled examples. Two Standard references (`Error::Context` and `input()`) now show readable, complete public declarations and usage fragments.

`DOCUMENTATION.md` establishes contribution guidance outside the published docs. `scripts/check-links.mjs` now rejects local-only navigation URLs, missing primary headings, and missing or Markdown-marked HTML titles. Existing publication, route, fragment, search, sitemap, diagnostic, and API identity checks remain active.

## Validation

- `vix --version` and `vix -h` were run; the installed revision is recorded above.
- TLS configuration and class, HTTP value, Network and Concurrency options, and Standard input/error fragments compiled in isolated `c++ -std=c++20 -fsyntax-only` harnesses against installed public headers. The fragments do not claim runtime certificate, network, or input behavior.
- `npm run build` passed and generated 516 pages.
- `npm run check` passed, including 504 canonical documentation routes, internal links and fragments, reference inventories, search and sitemap coverage, and draft exclusion.
- `git diff --check` passed after the first batch of edits.
- Representative desktop TLS concept and mobile HTTP reference renders were inspected in headless Chrome. This is not a complete visual or accessibility audit.
- The RFC Editor confirms that RFC 9846 is the current TLS 1.3 specification and obsoletes RFC 8446; the existing TLS specification link was retained.

## Continued revision findings

Two Standard cancellation references now show their full public operation signatures and ownership-aware fragments. A direct installed-CLI example observed first request `true`, second request `false`, shared token requested, and one synchronous callback invocation (`true false true 1`). This observation does not prove behavior of every concurrent race.


A site-wide positioning scan of published sources found no description of Vix as a web framework or web-development platform. The homepage and all major section/Domain overviews describe native C++ primitives. The architecture remains one published technical source tree, separate general pages and unpublished drafts. A paragraph-duplication scan found repeated error-reference boilerplate and several link-only Example sections; these require individual editorial decisions rather than blanket deletion.

Network `OperationOptions` and `ListenOptions` and Concurrency `WorkOptions` and `ExecutionResource::Options` now show their public aggregate declarations and focused compiled fragments. One incorrect `Provider::listen()` URL was caught by `npm run check` and corrected before the batch passed.

## Findings and remaining work

The unrelated system `/usr/local/include/vix/http/Http.hpp` lacks `PersistentServerSession`; an initial syntax check against it failed. The installed CLI resolves to `/home/softadastra/.local/share/vix/dev-stage-127227c/bin/vix`. Its matching SDK headers do contain `PersistentServerSession`, and the session fragments compiled against both that SDK and the audited source headers. Do not use `/usr/local/include` as a proxy for the installed CLI.

An initial scan found 61 type-reference pages that displayed a forward declaration. Thirteen public structs and three TLS classes were corrected; no candidates remain. A heuristic scan identified 59 reference pages whose Example sections only linked elsewhere and 267 without a level-two Example heading. These counts are review queues, not automatic defect counts. A separate scan found em dashes on 454 published source pages, often in source-link labels. Changes to punctuation need editorial review in context.

The full technical and editorial review of all 504 published pages, 12 general pages, and 36 drafts is **not complete**. Declaration and overload verification, examples, specifications, diagnostics, Toolchain behavior, platform claims, external links, SEO, full desktop/mobile and keyboard behavior, and source-link destinations require further page-by-page work. No new Vix implementation defect was confirmed in this pass. The previously recorded stale `Http.hpp` streaming comment remains an implementation documentation defect. Non-Linux platform behavior was not validated here. No commit, push, or deployment was performed.

The checklist is the resume point. The next pass should finish the partially revised type and function pages before marking them complete, then continue through the remaining reference inventory and the other website sections. Do not interpret a successful website build as full technical qualification.

Four further Standard type references (`Deadline`, `Duration`, `Error`, `ErrorIdentity`) now show source-checked public interface excerpts and focused snippets. Their snippets compiled against the installed CLI matching SDK. `npm run build` and `npm run check` passed after this batch. No forward-declaration-only candidate pages remain. Full individual review of these four pages remains pending, including compressed member-contract presentation.

The Process and ProcessSpec type references now display source-checked public interfaces and focused snippets. The snippets compiled against the installed matching SDK. `npm run build` and `npm run check` passed after this batch. Nine candidate forward declarations remain; both Process pages remain marked partial pending full review.

Six Network type references now show source-checked public interface excerpts and focused usage fragments. Address wording was corrected to remove an erroneous claim that an Address stores a port. All six fragments compiled against the installed matching SDK (the Awaiter fragment inside a minimal coroutine compilation context). `npm run build` and `npm run check` passed after this batch. Three Files forward-declaration candidates remain; the six Network pages remain partial pending full individual review.

The remaining Files type references (`DirectoryIterator`, `File`, `Path`) now show source-checked public interface excerpts and focused snippets. All snippets compiled against the installed matching SDK. A new incorrect `file-io` route was caught by the link check and corrected to `reading-files`; `npm run build` and `npm run check` then passed. The original 61-page forward-declaration candidate queue is exhausted. These pages still need full individual editorial and semantic review.

Four Concurrency error identities received individual review against their declarations and emitting paths: `capacity_exhausted`, `completion_already_taken`, `deadline_expired`, and `execution_unavailable`. Each gained a focused, compiled handling fragment. The WASI-specific source link for `execution_unavailable` now points to the actual provider. `npm run build` and `npm run check` passed. These four pages are the first published pages marked fully reviewed in the checklist.

The Concurrency error index was reviewed individually: all 19 names and numeric codes match the source. `invalid_configuration`, `invalid_notification_registration`, and `invalid_work_handle` were reviewed against their emitting paths and gained compiled handling fragments. `npm run build` and `npm run check` passed after this batch. Eight Concurrency reference pages have now been marked fully reviewed.

Four notification error pages received individual source and contract review. Their handling fragments compiled against the matching SDK. The two exception identities now explicitly restrict their catch behavior to exception-enabled builds. `npm run build` and `npm run check` passed. Twelve Concurrency reference pages are marked fully reviewed.

Six resource creation, shutdown, and shutdown-context error pages were reviewed individually against source emission paths. The resource creation page now distinguishes catchable preparation failure from allocation exhaustion under Standard policy. Their six handling fragments compiled against the matching SDK, and the website build/check passed. Eighteen Concurrency reference pages are marked fully reviewed.

`worker_exception` and `would_deadlock` now have compiled handling examples that preserve the distinction between admission Result and accepted work Completion. Their declarations, emission paths and references were reviewed. Build/check passed; all 20 Concurrency error-reference pages are marked individually reviewed.

The nine remaining Concurrency reference pages were reviewed: two index pages and seven public type pages. Source-checked interface excerpts and compiled fragments now cover `ExecutionResource`, `WorkHandle`, `WorkContext`, `ReadySubscription`, and `NotificationRegistration`; the two option aggregates had already been corrected and compiled. Thread-safety boundaries and shutdown/notification lifetime were made explicit. All seven public types match the source inventory. `npm run build` and `npm run check` passed. All 29 Concurrency reference pages are marked individually reviewed, but the Domain concepts, examples, cross-domain claims and broader website checklist remain open.

The documentation coverage page was individually revised. Its stale claim that Process, Network, Concurrency, TLS and HTTP lacked symbol references was removed. The page now distinguishes the released source/CLI inventory baselines from the audited development source and installed CLI, lists actual group counts, and explains coverage limits. Seven Files header entries in `content/coverage-inventory.json` now point to their existing symbol reference rather than a concept-only route. All three Git revisions were verified in the appropriate local repositories; the CLI link was corrected to `vixcpp/cli`. Build/check passed. Thirty published pages are marked individually reviewed.

All seven Files enum pages and their index were reviewed against `Options.hpp`, `FileInfo.hpp`, and relevant call sites. The declarations now use readable Allman formatting; every enum page gained a small compiled fragment. An enum-by-enum script compared every public enumerator with the page anchors. The Files reference checker was adjusted to accept whitespace-only formatting changes inside C++ declaration blocks while still requiring the inventory declaration. `npm run build` and `npm run check` passed. Thirty-eight published pages are marked individually reviewed.

Six Files error identity pages received individual review. Their declarations and emitting provider paths were compared, focused handling fragments compiled against the matching SDK, and source links were added where implementation behavior matters. The copy failure page now states the POSIX cleanup risk concretely. A malformed fragment URL was caught by the link check and corrected. Build/check passed. Forty-four published pages are marked individually reviewed.

Six further Files error references (`flush_failed`, `interrupted`, `invalid_offset`, `invalid_path`, `invalid_utf8`, `io_failure`) received individual source and contract review. Their focused fragments compiled against the matching installed SDK. Compilation exposed a missing `ReadLimit` argument in the initial `read_utf8` fragment; it was corrected before publication. `npm run build` and `npm run check` passed, including all 504 canonical routes. Fifty published pages are now marked individually reviewed.

The Files errors index and five more identity pages (`name_too_long`, `no_space`, `not_a_directory`, `not_a_file`, `not_found`) were individually reviewed. The index lists all 29 public identities. Five handling fragments compiled against the matching installed SDK; the site build and full check passed. The pages now distinguish fallback identities from provider translations and note relevant partial effects or existence-check races. Fifty-six published pages are marked individually reviewed.

Six more Files error identities (`not_same_filesystem`, `path_not_utf8`, `permission_denied`, `quota_exhausted`, `read_failed`, `read_only_filesystem`) received individual review of their public declarations, native-provider behavior, ownership and recovery implications. Their fragments compiled against the installed matching SDK. The site build and full check passed. The Windows limits for quota and read-only identity translation are now explicit. Sixty-two published pages are marked individually reviewed.

The final six Files error identities (`remove_failed`, `rename_failed`, `resource_exhausted`, `size_limit_exceeded`, `symlink_not_allowed`, `write_failed`) were reviewed individually. Each now has an operation-specific compiled fragment and source links to the relevant providers. The notes address partial removal/write effects, native translation, read-buffer allocation beyond `ReadLimit`, and the limited scope of link rejection. `npm run build` and `npm run check` passed. All 30 Files error-reference pages are marked reviewed; 68 published pages total are marked individually reviewed.

The first four Files function references (`copy_file`, `create_directories`, `create_directory`, `exists`) were individually reviewed against declarations and both providers. Their usage fragments compiled against the matching SDK. `copy_file` now spells out synchronous transfer, non-atomic replacement and lack of crash durability while retaining the known data-loss warning. Directory operations now state partial creation and ownership; `exists` states observation-only semantics. The Files reference checker now compares declarations with whitespace normalization inside fenced C++ blocks to permit readable line layout while still checking source signatures. Build/check passed. Seventy-two published pages are marked individually reviewed.

The Files functions index and `info`, `iterate`, and `open` references were individually reviewed. The function index now has clear scope and source links. `info` describes optional metadata and Windows modification-time behavior; `iterate` describes owning resource and independent `next`/`close` outcomes; `open` describes ownership, possible blocking, post-failure effects, and current POSIX descriptor-inheritance behavior. Fragments compiled against the matching SDK. The build renderer now recognizes whitespace-formatted source-equivalent declarations when linking signature types; the generated `open` signature link check and all other website checks passed. Seventy-six published pages are marked individually reviewed.

Four Files function references (`read_all`, `read_utf8`, `remove_directory`, `remove_file`) were individually reviewed. The read pages now distinguish content limits from total allocation and explain that failed complete reads return no partial value. The removal pages document synchronous calls, final-entry behavior, namespace races and lack of secure erasure. Fragments compiled against the installed matching SDK; build/check passed. Eighty published pages are marked individually reviewed.

The last four Files function references (`remove_tree`, `rename_replace`, `write_all`, `write_utf8`) were individually reviewed against declarations and provider implementations. They now spell out synchronous ownership boundaries, partial-effect risk, default rename policy, write-buffer lifetime, and the distinction between close success and durable storage. Existing `remove_tree` correctness warnings were retained. Four fragments compiled against the installed matching SDK; build/check passed. All 16 Files function-reference pages are marked reviewed, and 84 published pages total are marked individually reviewed.

The Files reference overview and all seven `CopyOptions` references were individually reviewed. The overview now ends with pinned source and related-doc sections. `CopyOptions` member pages now separate declarations, describe policy-only ownership and moved-from limits, and include focused compiled fragments. Inline source definitions were reformatted without changing declarations, and the checker accepts their whitespace layout. Build/check passed. Ninety-two published pages are marked individually reviewed.

All five `DirectoryEntry` reference pages were individually reviewed against `FileInfo.hpp`. Constructor and assignment overloads now have separate readable declarations; member pages explain the owned `Path`, borrowed return reference, and advisory type hint. Their fragments compiled against the installed matching SDK, and build/check passed. Ninety-seven published pages are marked individually reviewed.

All seven `DirectoryIterator` references were individually reviewed against the public header and POSIX/Windows implementations. They now distinguish end-of-directory from closure, document repeated close and moved-from preconditions, and state that the same instance requires coordinated use. The assignment page covers both deleted overloads; every member has a focused usage or type-trait illustration. Snippets compiled against the installed matching SDK; build/check passed. One hundred four published pages are marked individually reviewed.

The first five `File` member references (`access`, assignment, constructor, close, destructor) were individually reviewed. They now distinguish deleted assignment from move construction, close-error observation from destructor cleanup, and the exclusive-access requirement during close/destruction. Fragments compiled against the installed matching SDK; build/check passed. One hundred nine published pages are marked individually reviewed.

The `File` type overview and `disposition`, `flush`, and `is_open` pages were individually reviewed. The type overview now states its same-instance concurrency restriction and links both providers. `flush` distinguishes native synchronization from directory-entry durability, and `is_open` is described as a local ownership observation. Fragments compiled against the matching SDK; build/check passed. One hundred thirteen published pages are marked individually reviewed.

The remaining four `File` member references (`read_some`, `write_some`, `seek`, `tell`) were individually reviewed. The pages now state span lifetime, partial counts, EOF versus empty buffers, lack of durability on write, failed seek positioning, and same-handle coordination. Four fragments compiled against the installed matching SDK; build/check passed. All thirteen `File` reference pages are marked reviewed; 117 published pages total are marked individually reviewed.

All five `FileInfo` pages were individually reviewed. The constructor page now distinguishes manually supplied metadata from a filesystem observation; accessor pages explain owned optional values, borrowed references and staleness, including the Windows modification-time case. Fragments compiled against the installed matching SDK; build/check passed. One hundred twenty-two published pages are marked individually reviewed.

The Files types index and first six `OpenOptions` member pages were individually reviewed. Factory pages now show readable inline declarations and distinguish policy construction from later `open()` behavior. Constructor and assignment pages separate overloads and specify value semantics. Snippets compiled against the matching SDK; build/check passed. One hundred twenty-nine published pages are marked individually reviewed.

The remaining six `OpenOptions` references were individually reviewed. They now distinguish policy construction from native opening, spell out truncation and creation effects, and give focused compiled examples. Source-equivalent inline definitions are formatted readably. The build/check passed. All twelve `OpenOptions` pages are marked reviewed, and 135 published pages total are marked individually reviewed.

The first five `Path` references (`assignment`, constructor, destructor, `display`, `empty`) were individually reviewed. They now distinguish value ownership from filesystem existence, document moved-from limits and diagnostic display's non-round-trip form, and include focused compiled fragments. Build/check passed. One hundred forty published pages are marked individually reviewed.

Four more `Path` references (equality, extension, filename, `from_utf8`) were individually reviewed. The pages now distinguish lexical representation from object identity, describe platform-specific trailing-separator behavior, and state input-view ownership and precise error identities. Fragments compiled against the installed matching SDK; build/check passed. The `Path` overview has been improved but remains partial until all members are reviewed. One hundred forty-four published pages are marked individually reviewed.

The remaining seven `Path` member pages and the type overview were individually reviewed. They now distinguish provider-specific absolute-path classification, lexical joining and normalization from containment, and owned conversion output from native path availability. All fragments compiled against the matching installed SDK; build/check passed. All seventeen `Path` reference pages are marked reviewed. One hundred fifty-two published pages total are marked individually reviewed.

All six `ReadLimit` references were individually reviewed. They now specify inclusive accepted-content bytes, zero-limit behavior, and the distinction between content limits and total allocations. Source-equivalent inline declarations were formatted readably; the Files checker now treats whitespace inside empty braces as formatting. Focused fragments compiled against the installed matching SDK; build/check passed. One hundred fifty-eight published pages are marked individually reviewed.

All six `RemoveTreeOptions` pages were individually reviewed. They now limit `ignore_missing` to an absent root, distinguish policy construction from destructive execution, and link the known recursive-removal limitations. Source-equivalent declarations are formatted readably; fragments compiled against the installed matching SDK. Build/check passed. One hundred sixty-four published pages are marked individually reviewed.

All four `RenameOptions` references were individually reviewed. The overview incorrectly directed readers to nonexistent `rename()`; it now links `rename_replace()`. The pages state that policy construction does no filesystem work and that replacement remains platform-dependent. Fragments compiled against the installed matching SDK; build/check passed. One hundred sixty-eight published pages are marked individually reviewed.

All seven `WriteOptions` reference pages were individually reviewed against the public header. The factory pages now avoid repetitive boilerplate and distinguish constructing a policy from applying it to a destination. Copy and move operations, same-object synchronization, and partial-write consequences are explicit. All seven fragments compiled against the installed matching SDK; `npm run build` and `npm run check` passed. All 145 Files reference pages are marked individually reviewed; 175 published pages total are marked reviewed. Files conceptual chapters, specifications, example execution, and wider site audit remain open.

The HTTP errors index and five individual identities were reviewed against `Http.hpp`, `HttpApi.cpp`, `HttpsApi.cpp`, and `PersistentSession.cpp`. The pages now distinguish preparation failures from failures after submission, identify provider mismatch as an HTTPS-specific preparation error, and link the actual declaration lines. Six usage fragments compiled against the installed matching SDK; build/check passed. 181 published pages are marked individually reviewed. The next pages are HTTP function references.

All eight HTTP function-reference pages were individually reviewed against `Http.hpp`, `Https.hpp`, `HttpApi.cpp`, and `HttpsApi.cpp`. Generic text that incorrectly discussed client request snapshots on server admission functions was replaced with each function’s preparation, ownership, deadline, and session contract. The TLS server pages distinguish server credential presentation from client authentication. Seven function fragments compiled against the installed matching SDK; build/check passed. 189 published pages are marked individually reviewed.

The HTTP reference overview, types index, and eight value-type references were individually reviewed. Source links now point to exact public definitions, with streamed types linking their actual persistent-session implementation. Five value-type pages gained focused examples; all eight value-type examples compiled against the matching SDK. The overview and types index cover the plain HTTP and HTTPS declarations. Build/check passed. 199 published pages are marked individually reviewed. The three HTTP session type pages remain pending.

The three HTTP session-type references were individually reviewed against their declarations and `HttpApi.cpp`, `HttpsApi.cpp`, and `PersistentSession.cpp`. The pages now distinguish server-side TLS negotiation from client authentication, state that move assignment may release a handle while active operations retain state, and describe serial and streaming phases. Long declarations were moved out of member tables into readable blocks. All three usage fragments compiled; build/check passed. All 27 HTTP reference pages are marked individually reviewed, bringing the individually reviewed published-page total to 202. HTTP conceptual chapters and other sections remain open.

The API reference landing page was individually reviewed. It now links each Domain and reference together, points to revision-pinned source directories, and ends with separate source and related-documentation sections. Build/check passed. 203 published pages are marked individually reviewed.

Both Network enum-reference pages were individually reviewed. `AddressFamily` now distinguishes an address value from socket or route availability, has a compiled usage fragment, and links the declaration and actual numeric parser instead of unrelated operation code. Build/check passed. 205 published pages are marked individually reviewed.

Five Network error identities (`address_in_use`, `address_unavailable`, `close_failed`, `connection_aborted`, `connection_refused`) were individually reviewed against declarations and native/backend operation code. The pages now distinguish local bind conflicts from unavailable addresses, recorded close failure from a retry of native close, and stream abort from orderly EOF. Five focused fragments compiled against the matching SDK; build/check passed. 210 published pages are marked individually reviewed.

Six more Network error references (`connection_reset`, `host_unreachable`, `invalid_address`, `invalid_port`, `io_failure`, `network_unreachable`) were individually reviewed. Numeric parsing and endpoint construction pages now point to `Address.cpp`; native connectivity identities link POSIX and Windows translations. The pages distinguish EOF from reset, host from network reachability, and preparation errors from asynchronous completion. Six fragments compiled against the installed matching SDK; build/check passed. 216 published pages are marked individually reviewed.

The Network error index was individually reviewed against both public headers. It enumerates all 21 public identities, distinguishes preparation errors from failure and cancellation completions, and includes a compiled classification fragment. Build/check passed. 217 published pages are marked individually reviewed.

Six Network lifecycle and resource error identities (`operation_in_progress`, `peer_closed`, `permission_denied`, `provider_in_use`, `provider_stopped`, `resource_exhausted`) were individually reviewed. Their pages now distinguish active-operation conflicts from lifetime violations, ordinary EOF from closed-resource errors, and failed shutdown from completed shutdown. Six fragments compiled against the installed matching SDK; build/check passed. 223 published pages are marked individually reviewed.

The final four Network error identities (`timed_out`, `transport_owned`, `unsupported`, `write_shutdown`) were individually reviewed. The timeout page and error index now state that a native timeout can share the same identity as deadline expiry. Private transport ownership is described without presenting the lease as a public API. Four fragments compiled; build/check passed. All 22 Network error-reference pages are marked reviewed, and 227 published pages total are marked individually reviewed.

The Network functions index and `run<T>()` reference were individually reviewed against the declaration and inline template implementation. The `run<T>()` page now shows the distinct outer `Result` and inner `Completion` handling in a compiled fragment and links the actual implementation in `Provider.hpp`. Build/check passed. 229 published pages are marked individually reviewed.

The Network reference overview and `Address` and `Endpoint` type pages were individually reviewed. The overview no longer links to itself as a related concept; the value-type pages now link `Address.cpp` instead of unrelated Network operation files. `Address::display()` now documents its unexpected native-format failure path. Both usage fragments compiled; build/check passed. 232 published pages are marked individually reviewed.

The Network types index, `ListenOptions`, `OperationOptions`, `Operation<T>::Awaiter`, and `Operation<T>` pages were individually reviewed. `Operation<T>` now displays its public interface instead of a forward declaration and has a compiled single-consumer usage fragment. The awaiter fragment was syntax-checked inside a coroutine harness; the option fragments compiled. Source links point to the public definitions. Build/check passed. 237 published pages are marked individually reviewed.

`Provider`, `TcpConnection`, and `TcpListener` references were individually reviewed against their headers and `Network.cpp`/`Engine.cpp`. The pages now state moved-from method behavior, provider destruction’s dependency and thread constraints, active-operation closure errors, and the distinction between a released handle and retained operation state. Tables use concise method labels with declarations in code blocks. Three fragments compiled; build/check passed. All 37 Network reference pages are marked individually reviewed; 240 published pages total are marked reviewed. Network concepts and broader site stages remain open.

Both Process enum-reference pages were individually reviewed against `ExitStatus.hpp` and the POSIX and Windows providers. `ExitKind` now distinguishes child exit codes from Process wait failure, and its example compiles against the matching SDK. Build/check passed. 242 published pages are marked individually reviewed.

The first five Process error-reference pages (`access_denied`, `already_exited`, `broken_pipe`, `close_failed`, `executable_not_found`) were individually reviewed against the public identities and POSIX/Windows code. They now include focused fragments for launch, termination, and pipe operations, and distinguish failed launch from child-defined exit. All five fragments compiled against the installed matching SDK; build/check passed. 247 published pages are marked individually reviewed.

- Process error reference index reviewed against all 20 public identities. The classification fragment compiled against installed SDK; build and check passed. Individual published pages reviewed: 248/504.

- Five Process configuration/launch error pages reviewed against declarations and provider call sites; source links anchored and usage fragments compiled. Build and check passed. Individual published pages reviewed: 253/504.

- Five Process lifecycle and resource error pages reviewed individually; examples compiled; build/check passed. Individual published pages reviewed: 258/504.

- Final five Process error identities reviewed individually, including timeout versus child termination and WASI capability boundary; fragments compiled and build/check passed. Individual published pages reviewed: 263/504.

- Process function and reference landing pages reviewed; spawn and type fragments compiled. One mistaken conceptual link was caught by npm check, corrected, then build/check passed. Individual published pages reviewed: 267/504.

- ChildInput and ChildOutput references reviewed fully against headers and provider behavior; clarified blocking, independent endpoints, EOF, and closure. Fragments compiled, build/check passed. Individual published pages reviewed: 269/504.

- Environment and Executable references reviewed against headers and provider implementations; clarified capture timing, owned string data, resolution boundary, and shared immutable state. Fragments compiled, build/check passed. Individual published pages reviewed: 271/504.

- ExitStatus, ProcessId, and WaitOptions references fully reviewed; replaced generic ownership text with actual observation, identity, and cancellation/deadline contracts. Fragments compiled, build/check passed. Individual published pages reviewed: 274/504.

- Process and ProcessSpec references reviewed fully against headers and POSIX/Windows behavior; clarified wait versus termination, endpoint transfer, and launch configuration. Fragments compiled, build/check passed. Individual published pages reviewed: 276/504.

- All three Process standard-stream policy references fully reviewed; clarified configuration versus launch-time pipe creation, file borrows, Windows absent inherited-handle fallback, and merged stream behavior. Fragments compiled, build/check passed. Individual published pages reviewed: 279/504. Process reference section complete.

- Standard CompletionStatus and enumeration index reviewed; readable declaration and status-guard examples added. Fragments compiled, build/check passed. Individual published pages reviewed: 281/504.

- Standard input errors index reviewed and six individual identity references added for previously aggregated public errors. Each emission path checked against Input.hpp, each fragment compiled against installed SDK. The first check caught legacy index fragments, preserved with linked headings; build/check then passed. Published corpus is now 510 pages, with 288 individually reviewed (282 original pages plus six new pages).

- All four Standard function reference pages reviewed; args declaration corrected, print declaration formatted, usage fragments added to pages that only linked out, input error links improved. Fragments compiled and build/check passed. Individual published pages reviewed: 292/510.

- Standard reference overview, types index, Arguments, and nested iterator reviewed; clarified borrowed argument storage and formatted separate iterator declarations. Fragments compiled, build/check passed. Individual published pages reviewed: 296/510.

- Standard cancellation registration, source, and token references reviewed against inline implementation; callback timing, blocking reset, moved-from state and declaration formatting clarified. Fragments compiled, build/check passed. Individual published pages reviewed: 299/510.

- Completion<T> and Completion<void> references reviewed; replaced incomplete forward declarations with source-checked public interfaces, formatted overloads, and standalone usage fragments. Build/check and fragment compilation passed. Individual published pages reviewed: 301/510.

- Deadline, Duration, and Error::Context references reviewed; declaration groups reformatted, time contracts checked, and owned context clarified. Fragments compiled, build/check passed. Individual published pages reviewed: 304/510.

- Error and ErrorIdentity references reviewed against headers; constructor and overload declarations reformatted with exact specifiers. Fragments compiled, build/check passed. Individual published pages reviewed: 306/510.

- Four Standard clock and instant references reviewed against headers; grouped declarations reformatted and source anchors added. Fragments compiled, build/check passed. Individual published pages reviewed: 310/510.

- Result<T> and Result<void> references reviewed; replaced forward declarations with complete public interfaces, corrected consumed-state semantics, and added local usage fragments. Fragments compiled, build/check passed. Individual published pages reviewed: 312/510. Standard reference section complete.

## TLS enumeration reference batch

Reviewed three TLS enumeration pages against TlsConfig.hpp, TlsConfig.cpp, and OpenSslDriver.cpp. Corrected the declarations, identity and version contracts, source links, and usage fragments. Verified both fragments with the installed SDK. `npm run build` and `npm run check` pass. The canonical page review count is 315/510. RFC 9846 is the current TLS 1.3 specification as of December 2026; it obsoletes RFC 8446.

## TLS error reference batch

Reviewed all 11 public TLS error identities and their landing page individually against Errors.hpp, TlsConfig.cpp, TlsChannel.cpp, OpenSslDriver.cpp, and PrivateChannel.cpp. Corrected transport_failure to distinguish attachment failure from a Network lease-claim error. Added specific reporting conditions, handling, and locally compiled status-checking fragments. `npm run build` and `npm run check` pass. Canonical page review count: 327/510.

## TLS type reference batch

Reviewed TLS reference landing pages and all six public TLS types against TlsConfig.hpp, TlsChannel.hpp, TlsConfig.cpp, TlsChannel.cpp, OpenSslDriver.cpp, and PrivateChannel.cpp. Clarified copied configuration state, trust and credential loading, move-only transport ownership, lazy operations, 32 KiB send bound, borrowed buffers, concurrent direction restrictions, failure and cancellation, and bidirectional close notification. Compiled all six type usage fragments with the installed SDK. `npm run build` and `npm run check` pass. Canonical page review count: 335/510. All 23 TLS reference pages are individually reviewed.

## Diagnostic reference batch A/B

Reviewed A0000, B0000, and B1001 against the current integrated CLI catalog and emission paths. Reproduced A0000 and B0000 using installed `vix 3.0.0-dev.127227c` in isolated local workspaces. Updated diagnostic source links to audited integrated source revision, verified all 103 target files exist, and extended the coverage check to distinguish release baseline from current source. `npm run build` and `npm run check` pass. Canonical page review count: 338/510.

## Compiler diagnostic batch

Reviewed all 11 C-series diagnostic pages individually against the current CLI catalog and classifier. Built each displayed failing C++ example with the installed CLI in disposable local directories and confirmed the expected code, including C4003 also producing C4004. Replaced mismatched C1002 and C5001 transcripts with captured output from their displayed source, replaced C0000 fabricated fixture output with a locally reproduced `static_assert` example, and improved template declaration formatting. GCC and Clang C1002 classifications were checked. `npm run build` and `npm run check` pass. Canonical page review count: 349/510.

## Acquisition, linker, manifest, package, and Toolchain diagnostics

Reviewed 13 G/L/M/P/T diagnostic pages against the current catalog and relevant CLI adapters. Replaced internal structured-fixture examples with public situations, reproduced L0000/L1001/L2001 and M0000/M1001/M1002 with the installed CLI, and removed normalized or duplicate transcripts. P1001 was also verified offline with a disposable native project; P1002 and Registry routing conditions were source-checked without altering Registry state. An invalid direct-source CXX setting produced R0000 on the installed CLI, so T1001 now states route-specific classification. `npm run build` and `npm run check` pass. Canonical page review count: 362/510.

## Runtime diagnostic batch

Reviewed all 11 R-series pages against catalog and runtime/sanitizer classifier sources. Ran R1001/R1002/R1004/R2001/R2002/R3001/R4001/R4002 examples in disposable local directories with bounded execution and core dumps disabled; each produced its documented identity on this Linux x86-64 host. Added actual installed CLI output next to those examples and qualified timing and sanitizer limits. Syntax-checked R3002/R3003 fragments without executing the deliberately invalid mutex operation. `npm run build` and `npm run check` pass. Canonical page review count: 373/510.

## Diagnostic overview and presentation

Reviewed the three diagnostic conceptual/landing pages. Replaced the truncated index with an individually linked inventory of all 38 catalog identities and removed the internal engineering archive reference. Reproduced a two-instantiation C5001 example with the installed CLI and placed its exact transcript after the source. Added pinned current source and related links to the presentation page. `npm run build` and `npm run check` pass. Canonical page review count: 376/510. All 41 diagnostic pages are individually reviewed.

## Concurrency conceptual documentation

Reviewed all 10 Concurrency conceptual pages individually against the audited public header, worker implementation, and build selection. Expanded the overview fundamentals and central execution model; clarified admission, ownership, worker execution, terminal publication, memory visibility, cancellation, progress, and shutdown without promoting queue internals to guarantees. Compiled a new ownership/synchronization fragment and ran all six complete chapter examples with the installed CLI on Linux x86-64. Updated the changed example hash in `content/validation/concurrency-examples.json`. `npm run build` and `npm run check` pass. Canonical page review count: 386/510.

## Files conceptual documentation, first batch

Reviewed the Files API index and the concurrency, copying, directories, and error handling chapters individually against public declarations and native providers. Preserved their validated examples and explicit integrity defect warnings. Added separate pinned Source code and Related documentation sections to each. `npm run build` and `npm run check` pass. Canonical page review count: 391/510.

## Files conceptual documentation, second batch

Reviewed positioning, getting started, guarantees, overview, and memory chapters individually. Checked the provider and common implementation paths, corrected the source attribution for `SeekOrigin`, and retained explicit resource and defect limits. Added separate pinned Source code and Related documentation sections. `npm run build` and `npm run check` pass. Canonical page review count: 396/510.

## Files conceptual documentation, third batch

Reviewed metadata, opening, paths, platform support, and reading individually. Replaced internal fixture and audit-count details in public platform prose with an explicit validation-status matrix, keeping all platform and correctness limits. Added pinned source and related documentation sections. `npm run build` and `npm run check` pass. Canonical page review count: 401/510.

## Files conceptual documentation, final batch

Reviewed removal, ownership, security, streaming I/O, and writing individually. Corrected stale Process-source language and removed public references to an internal capability fixture. Added pinned Source code and Related documentation sections to each of the 20 Files conceptual pages across this section review. The validated C++ example blocks were unchanged; the Files example hash and publication checks pass. `npm run build` and `npm run check` pass. Canonical page review count: 406/510. All Files conceptual and API reference pages have now been reviewed individually.

## HTTP conceptual documentation, first batch

Reviewed the API index, cancellation, troubleshooting, and framing chapters against the public HTTP and Network operation headers and implementation. Added short, independently syntax-checked deadline, completion and limit fragments where the previous text was entirely theoretical. `npm run build` and `npm run check` pass. Canonical page review count: 410/510.

## HTTP conceptual documentation, second batch

Reviewed the plain and authenticated first-exchange examples, HTTPS security boundary, overview and interoperability page. Removed the unrelated invalid-message role from the plain example, rebuilt it with the installed CLI, and ran both peer roles to the documented output. Updated its example hash. Added a syntax-checked TLS trust configuration fragment; replaced internal test inventory wording with public interoperability scope. `npm run build` and `npm run check` pass. Canonical page review count: 415/510.

## HTTP conceptual documentation, third batch

Reviewed messages, ownership, persistence, production considerations and protocol model individually against the HTTP public header and session implementation. Added syntax-checked fragments for owned message construction, borrowed stream-buffer lifetime and response framing. Added a scoped resource policy table and HTTP status-class explanation. `npm run build` and `npm run check` pass. Canonical page review count: 420/510.

## HTTP conceptual documentation, final batch

Reviewed protocol security, session execution, shutdown and the persistent streaming example individually. Removed internal test prose and added a syntax-checked one-shot operation fragment. Preserved the distinctions among HTTP completion, TCP closure and TLS authenticated shutdown. Existing streaming example evidence still matches the published source and terminal output. `npm run build` and `npm run check` pass. Canonical page review count: 424/510. All 18 HTTP conceptual pages and all HTTP API reference pages have now been individually reviewed.

## Network conceptual documentation, first batch

Reviewed addresses, API index, cancellation, connections/listeners and getting started individually. Ran all three complete programs directly with `vix main.cpp`; replaced unnecessary single-target project manifests and updated the example evidence and checker. Added a syntax-checked listener fragment. `npm run build` and `npm run check` pass. Canonical page review count: 429/510.

## Network conceptual documentation, second batch

Reviewed overview, operation outcomes, ownership, platform support and provider progress individually. Added syntax-checked receive and cooperative polling fragments and replaced internal validation-experiment wording with public platform status. Preserved per-direction I/O and borrowed-buffer lifetime restrictions. `npm run build` and `npm run check` pass. Canonical page review count: 434/510.

## Network conceptual documentation, final batch

Reviewed resource limits, security, shutdown, stream framing and troubleshooting individually. Added scoped resource and lifecycle tables and a syntax-checked fixed-record receive loop that handles short reads and EOF. Retained plaintext, buffer lifetime and aggregate admission limits. `npm run build` and `npm run check` pass. Canonical page review count: 439/510. All 15 Network conceptual pages and all Network reference pages have now been individually reviewed.

## Process conceptual documentation, first batch

Reviewed the API index, wait cancellation, environment and cwd, executable arguments, and first-process page individually. Added syntax-checked configuration and structured-argument fragments. Ran the self-launch example with `vix main.cpp`, removed its unnecessary single-target manifest, and updated the example evidence and checker. The two-target native project remains as an integration example. `npm run build` and `npm run check` pass. Canonical page review count: 444/510.

## Process conceptual documentation, final batch

Reviewed the overview, ownership, platform and security, streams and pipes, termination, troubleshooting, and waiting pages individually against the public Process headers and POSIX/Windows providers. Ran the pipe and error-boundary complete examples with `vix main.cpp` on the installed CLI; both returned their documented output. Replaced their unnecessary single-target manifests and updated the source and transcript hashes. `npm run build` and `npm run check` pass. Canonical page review count: 451/510. All 12 Process conceptual pages and all Process reference pages are now individually reviewed.

## TLS conceptual documentation

Reviewed all 14 TLS conceptual pages individually against the public headers, implementation and OpenSSL component gate. Added syntax-checked fragments for peer identity, selected trust and handshake deadlines. Preserved the independently validated authenticated two-process example and its recorded source hash. `npm run build` and `npm run check` pass. Canonical page review count: 465/510. External RFC link retrieval was unavailable during this pass; the links and current-status wording still need an independent live check before the final external-link gate is complete.

## Documentation entry, installation, Learn, platforms and specifications entry

Reviewed nine individual pages. Corrected obsolete claims that Standard and other Domains lacked symbol references. Ran the first program and a generated native project with the installed CLI, captured real cold and warm output, and corrected the project target name in the displayed transcript. Reviewed host versus target SDK claims, version-specific migration and release signature guidance. `npm run build` and `npm run check` pass. Canonical page review count: 474/510.

## Standard conceptual documentation

Reviewed all six Standard conceptual pages individually against the public declarations and existing example evidence. Corrected input error links to the six individual error pages and separated clock from instant source links. `npm run build` and `npm run check` pass. Canonical page review count: 480/510. All Standard conceptual and API reference pages are now individually reviewed.

## Toolchain documentation, first batch

Reviewed the Toolchain overview, native build system, command index and global options, plus `add`, `build`, `dev` and `fmt` individually. Compared installed help for the four commands and checked the pinned CLI submodule revision. Added pinned source and related sections to short entry pages. Replaced build-page internal test narratives, repeated invalidation transcripts and redacted compiler/linker output with direct behavioral contracts and diagnostic links. `npm run build` and `npm run check` pass. Canonical documentation page count reviewed: 488/510.

## Toolchain documentation, second batch

Reviewed `init`, `install`, `new`, `remove`, `update` and `upgrade` individually. Compared the installed CLI help for all six commands; checked project creation, exact-lock and graph-pruning distinctions against the pinned CLI source and the existing generated-file evidence. `npm run build` and `npm run check` pass. Canonical documentation page count reviewed: 494/510.

## Toolchain documentation, third batch

Reviewed `plugin` and `publish` against installed help and pinned manager/publication sources. Removed public fixture commit inventories, redacted terminal placeholders and internal regression source references while retaining operational contracts and observed minimal output. Reviewed dependencies, distributions, plugins and Registry landing pages; added pinned source and related sections where absent. `npm run build` and `npm run check` pass. Canonical documentation page count reviewed: 500/510.

## Toolchain commands and manifests batch

Reviewed nine remaining Toolchain pages individually, bringing canonical documentation review to 509 of 510 routes. Corrected the optional plugin package contract, removed an oversized local Git fixture from the native manifest reference, and qualified package-use planning against the audited native planner. Simplified command examples that used internal test workflows or intentionally failing sanitizer programs. `npm run build` and `npm run check` passed (522 built pages; 510 canonical documentation routes).

## Published page inventory complete

All 510 canonical documentation routes and 12 general website pages have been individually read and reviewed. The homepage reference sentence now points to the complete API reference. Current v3.0.0 release and security links were checked against live GitHub pages. `npm run build` and `npm run check` passed (522 total pages). Remaining work concerns draft classification and cross-site quality gates, not unreviewed published pages.

## Draft classification

Classified all 36 `_drafts` files as unpublished, incomplete or historical alternatives. Reviewed their titles, initial scope, and leakage scan. The build excludes `_drafts`, and `check-docs-publication` verifies they do not enter routes, search, or sitemap. Some drafts contain obsolete links and ordinary C++ I/O; they are retained only as unpublished source material and are not evidence for current public contracts.

## Cross-site source and editorial audit

The original 61 forward-declaration candidates have all been examined and resolved or classified; the user's remaining 47 candidates are covered by this completed candidate queue. A fresh reference scan found no link-only Example sections; the 22 reference pages without an Example heading are section indexes or the coverage inventory. A C++ code-fence scan found no unintended concatenated declaration lines; the one compressed `main()` is explicitly the input to `vix fmt`.

Published Markdown contained em dashes in prose, headings and source-link labels. Replaced them outside code fences with colons, preserved quoted terminal/code content, adjusted the diagnostic coverage check and Files reference generator, and passed build/check. An independent Git object audit found 108 source links incorrectly addressing the CLI submodule through the root Vix repository. Corrected them to the pinned CLI repository commit; all 133 unique pinned Vix and CLI source files now exist in the corresponding Git objects. Added a permanent structural source-link check to `npm run check`, with optional local Git object verification through `VIX_SOURCE_ROOT`. The Toolchain diagnostic source checker now follows the root repository's submodule commit. `VIX_SOURCE_ROOT=/home/softadastra/vixcpp/vix npm run check` passed. A temporary trailing-whitespace finding was corrected; `git diff --check` passed.

Representative desktop TLS reference and mobile HTTP concept pages were rendered in headless Chrome and visually inspected. Their content width, navigation, headings, code panel, responsive layout and inline table of contents rendered coherently. Browser interaction and dark theme checks remain open.

## Browser interaction check

Headless Chrome rendered representative desktop TLS and mobile HTTP pages. A Chrome DevTools Protocol interaction check verified that Toolchain opens on a fresh documentation visit with zero nested sections auto-open, Standard stays collapsed, manual collapse is stored, the collapsed state survives navigation even into Toolchain, reopening is stored across navigation, dark theme loads from stored preference, and the mobile documentation toggle is visible and collapsed by default. The browser and temporary local server were stopped after validation. These observations cover the tested browser and viewport, not every browser or assistive technology.

## External reference and privacy checks

The RFC Editor's live RFC 9846 page confirms it obsoletes RFC 8446 and RFC 5246; its status and the existing TLS wording were checked. RFC 9525, RFC 9325 and RFC 9110 pages were retrieved directly from the RFC Editor and match their documented subject matter. OpenSSL 3.5 documentation pages for `SSL_set1_host` and `SSL_shutdown` were retrieved. Other RFC link destinations use the RFC Editor's numbered info routes but were not individually retrieved in this pass; this is an external-link validation limit, not a known broken link.

Published Markdown has no personal home paths, temporary fixture paths, `<iostream>`, `std::cout`, `std::cerr`, or `std::cin` occurrences in the final scan. A scan found no residual forward-declaration-only class or struct lines in the API reference. All 603 pinned GitHub `#L` anchors fall within the corresponding local Git object's line count. The external `next` links on the community and news pages intentionally lead to current policy and change-history files; source references in technical documentation are pinned.

A second Chrome DevTools interaction check on a Toolchain terminal panel granted clipboard permission and brought the page to the foreground. Clicking Copy commands produced the exact command-node text; clicking Copy transcript produced the exact `pre code` text. Both buttons reported Copied. The temporary browser and server were stopped. This verifies the tested Chrome copy path without implying identical clipboard permissions in every browser.

Further live external checks retrieved RFC 3986, 5246, 5280, 9325, 9525, 9846 and 9110, both cited OpenSSL 3.5 function pages, the current GitHub Vix 3.0.0 release, the Vix security policy, vixcpp.com and softadastra.com. Direct local DNS resolution for remaining endpoints failed with `Temporary failure in name resolution`; the web retrieval service also could not open the Registry page and intermittently failed for RFC 9111 and 9112. The remaining external destinations are recorded as unverified rather than assumed working. No Registry state was changed.

RFC 9111 and RFC 9112 exact info destinations were subsequently retrieved successfully. Repeated Registry retrieval still failed through both local DNS and the web retrieval service; this is the sole external-link gate still open.
