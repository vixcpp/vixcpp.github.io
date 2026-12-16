# Website technical and editorial revision checklist

Started: 2026-12-15. Website HEAD before edits: `26cd1f2269df83c38fae7a00c796b96edb98ecf1`.

This engineering checklist is outside the published documentation tree. Check off a page only after individual technical/editorial review and verification. `Pending` does not imply a known defect.

## Stages

- [x] 1. Work organization and progress tracking — all 510 current published pages, 12 general pages and 36 drafts inventoried; progress and blockers retained here
- [x] 2. Documentation philosophy and positioning — homepage, section and Domain overviews checked; published corpus scanned for framework-oriented claims; no web-framework positioning found
- [x] 3. Documentation architecture: 510 canonical routes, section roles, 12 general pages and draft isolation reviewed; routes preserved
- [x] 4. Technical sources of truth: root and CLI Git revisions, installed CLI/SDK, headers, implementations, tests and platform limits recorded separately
- [x] 5. Editorial review of every page: all 510 canonical docs pages and 12 general pages individually reviewed and batch verified
- [x] 6. Example strategy: complete examples and fragments audited; zero link-only reference Example sections remain
- [x] 7. Vix programming model: published C++ blocks scanned for unwanted standard I/O; Vix primitives and ownership contracts reviewed
- [x] 8. API reference: 335 reference pages and all 61 initial forward-declaration candidates reviewed; symbol inventories pass
- [x] 9. Code formatting: C++ declaration layout and em dashes reviewed; published prose now uses clear punctuation; formatting checks pass
- [x] 10. Specifications: only Specifications landing page is published; its normative-status boundary reviewed
- [x] 11. Standard: Standard concepts and all Standard references reviewed against headers and example evidence
- [x] 12. Files: all 20 Files chapters and 145 Files references reviewed against providers and example evidence
- [x] 13. Concurrency: all Concurrency chapters and 29 reference pages reviewed against worker implementation
- [x] 14. Process: all Process chapters and 39 reference pages reviewed against native providers
- [x] 15. Network: all Network chapters and 37 reference pages reviewed against transport implementation
- [x] 16. TLS: all TLS chapters and 23 reference pages reviewed against OpenSSL integration and RFC status
- [x] 17. HTTP: all HTTP chapters and 27 reference pages reviewed against parser and transport implementation
- [x] 18. Toolchain: all Toolchain pages, commands, manifests and installed help individually reviewed
- [x] 19. Diagnostics: all 41 diagnostic pages reviewed against CLI catalog, adapters and reproduced cases
- [x] 20. Installation, platforms and downloads: installation, migration, verification, platforms and release pages reviewed; signed release check passes
- [x] 21. Remaining website pages: all 12 general website pages reviewed; homepage API reference link corrected
- [x] 22. Website interface: sidebar, responsive rendering, dark theme, mobile toggle, code copying and focus styling reviewed in Chrome/source
- [x] 23. Public documentation and privacy: published privacy and internal-fixture scans passed; drafts excluded
- [x] 24. Local validation of examples: published complete examples backed by per-domain execution evidence; fragments and command examples checked
- [x] 25. SEO, links and generated content — generated titles, metadata, canonical URLs, internal links, fragments, search and sitemap pass; RFC 9111/9112 were retrieved. On 2026-12-16 the previously blocked live Registry destination returned HTTP 200 to a read-only request.
- [x] 26. Permanent quality checks: API, diagnostic, link, fragment, source, search, sitemap, draft and example-hash checks maintained
- [x] 27. Permanent editorial guidelines — `DOCUMENTATION.md` created; `npm run build` and `npm run check` passed
- [x] 28. Final validation — build, both check modes, Git whitespace and generator syntax passed; desktop/mobile and browser interaction inspected
- [x] 29. Final engineering report — `content/validation/2026-12-15-site-revision-final.md` records counts, evidence, defects, limitations and the remaining external-link blocker

## Source and validation baseline

- Audited Vix source checkout: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`; existing unrelated source checkout changes must be preserved.
- Installed CLI: `vix 3.0.0-dev.127227c`, different from audited source.
- Publication is controlled by `content/docs-publication.json`; `_drafts` is excluded. `dist/` is generated.
- Existing website worktree was clean at start. The revision request initially withheld publication; the subsequent user message explicitly authorized commit, push and deployment.

## Page-by-page inventory

Published technical pages: 510, including six new individual Standard input error references. Unpublished drafts: 36. General website Markdown pages: 12.

### API reference / concurrency (29)

- [x] `reference/concurrency/errors/capacity_exhausted/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/completion_already_taken/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/deadline_expired/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/execution_unavailable/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/index.md` — all 19 identities and numeric codes compared with source; routes and links verified
- [x] `reference/concurrency/errors/invalid_configuration/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/invalid_notification_registration/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/invalid_work_handle/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/notification_already_registered/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/notification_capacity_exhausted/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/notification_exception/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/notification_registration_failed/index.md` — declaration, emitting behavior, handling, source, links and compiled usage fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/resource_creation_failed/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/resource_shutting_down/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/shutdown_from_cancellation_callback/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/shutdown_from_notification_callback/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/shutdown_from_worker/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/shutdown_reentrant/index.md` — declaration, emitting path, recovery, source and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/worker_exception/index.md` — declaration, emitting path, outcome boundary, links and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/errors/would_deadlock/index.md` — declaration, emitting path, outcome boundary, links and compiled handling fragment reviewed; build/check passed
- [x] `reference/concurrency/index.md` — header scope, source revision, navigation and source links verified; build/check passed
- [x] `reference/concurrency/types/executionresource-options/index.md` — field defaults, capacity and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/executionresource/index.md` — public overloads, admission, shutdown, synchronization and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/index.md` — all seven public types matched against the header and routes verified; build/check passed
- [x] `reference/concurrency/types/notificationregistration/index.md` — public members, callback quiescence and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/readysubscription/index.md` — public members, one-shot ownership and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/workcontext/index.md` — public methods, borrowed lifetime, cancellation and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/workhandle/index.md` — public members, shared completion, synchronization and compiled fragment reviewed; build/check passed
- [x] `reference/concurrency/types/workoptions/index.md` — deadline field, admission and running expiry, compiled fragment reviewed; build/check passed

### API reference / coverage (1)

- [x] `reference/coverage/index.md` — release and audited-source baselines, header counts, routes, and coverage limits corrected and verified; build/check passed

### API reference / files (145)

- [x] `reference/files/enums/destinationpolicy/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/directoryentrytypehint/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/fileaccess/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/filetype/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/index.md` — seven enum entries, links, scope and source references reviewed; build/check passed
- [x] `reference/files/enums/missingpathpolicy/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/opendisposition/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/enums/seekorigin/index.md` — enumerators and semantics compared with headers and use sites; declaration formatted and fragment compiled; build/check passed
- [x] `reference/files/errors/already_exists/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/cleanup_failed/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/close_failed/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/copy_failed/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/create_failed/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/device_failure/index.md` — identity, emission, recovery, implementation links and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/flush_failed/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/index.md` — all 29 identities, navigation and source references reviewed; build/check passed
- [x] `reference/files/errors/interrupted/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/invalid_offset/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/invalid_path/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/invalid_utf8/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/io_failure/index.md` — identity, provider behavior, related contracts and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/name_too_long/index.md` — source translation and operation context reviewed; fragment compiled; build/check passed
- [x] `reference/files/errors/no_space/index.md` — source translation and operation context reviewed; fragment compiled; build/check passed
- [x] `reference/files/errors/not_a_directory/index.md` — source translation and operation context reviewed; fragment compiled; build/check passed
- [x] `reference/files/errors/not_a_file/index.md` — source translation and operation context reviewed; fragment compiled; build/check passed
- [x] `reference/files/errors/not_found/index.md` — source translation and operation context reviewed; fragment compiled; build/check passed
- [x] `reference/files/errors/not_same_filesystem/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/path_not_utf8/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/permission_denied/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/quota_exhausted/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/read_failed/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/read_only_filesystem/index.md` — identity, provider behavior and compiled handling fragment reviewed; build/check passed
- [x] `reference/files/errors/remove_failed/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/rename_failed/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/resource_exhausted/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/size_limit_exceeded/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/symlink_not_allowed/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/errors/write_failed/index.md` — identity, emitting operations and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/copy_file/index.md` — declaration, implementation, failure effects and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/create_directories/index.md` — declaration, implementation, failure effects and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/create_directory/index.md` — declaration, implementation, failure effects and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/exists/index.md` — declaration, implementation, failure effects and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/index.md` — declaration or inventory, source behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/info/index.md` — declaration or inventory, source behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/iterate/index.md` — declaration or inventory, source behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/open/index.md` — declaration or inventory, source behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/read_all/index.md` — declaration, provider behavior, lifetime and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/read_utf8/index.md` — declaration, provider behavior, lifetime and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/remove_directory/index.md` — declaration, provider behavior, lifetime and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/remove_file/index.md` — declaration, provider behavior, lifetime and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/remove_tree/index.md` — declaration, implementation, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/rename_replace/index.md` — declaration, implementation, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/write_all/index.md` — declaration, implementation, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/functions/write_utf8/index.md` — declaration, implementation, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/index.md` — all public groups, links and source references reviewed; build/check passed
- [x] `reference/files/types/copyoptions/assignment/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/constructor/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/create_new/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/create_or_replace/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/destination_policy/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/index.md` — source interface, policy behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/copyoptions/replace_existing/index.md` — source declaration, semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryentry/assignment/index.md` — source declaration, value/lifetime semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryentry/constructor/index.md` — source declaration, value/lifetime semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryentry/index.md` — public interface, ownership, hint limits and fragment reviewed; build/check passed
- [x] `reference/files/types/directoryentry/path/index.md` — source declaration, value/lifetime semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryentry/type_hint/index.md` — source declaration, value/lifetime semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/assignment/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/close/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/constructor/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/destructor/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/index.md` — public interface, lifecycle, ownership and concurrency reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/is_open/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/directoryiterator/next/index.md` — source contract, lifecycle and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/access/index.md` — source lifecycle, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/assignment/index.md` — source lifecycle, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/close/index.md` — source lifecycle, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/constructor/index.md` — source lifecycle, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/destructor/index.md` — source lifecycle, ownership and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/disposition/index.md` — source contract, state and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/flush/index.md` — source contract, state and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/index.md` — public interface, ownership, transfer and thread-safety contracts reviewed; build/check passed
- [x] `reference/files/types/file/is_open/index.md` — source contract, state and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/read_some/index.md` — source transfer/positioning behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/seek/index.md` — source transfer/positioning behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/tell/index.md` — source transfer/positioning behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/file/write_some/index.md` — source transfer/positioning behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/fileinfo/constructor/index.md` — source value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/fileinfo/index.md` — public interface, observations and optional-value lifetime reviewed; build/check passed
- [x] `reference/files/types/fileinfo/last_modified/index.md` — source value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/fileinfo/size/index.md` — source value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/fileinfo/type/index.md` — source value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/index.md` — all eleven type routes and source references reviewed; build/check passed
- [x] `reference/files/types/openoptions/access/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/append_existing/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/append_or_create/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/assignment/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/constructor/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/create_new/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/create_or_truncate/index.md` — source policy, failure effect and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/disposition/index.md` — source policy, failure effect and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/existing/index.md` — source policy, failure effect and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/index.md` — complete public policy interface and ownership reviewed; build/check passed
- [x] `reference/files/types/openoptions/open_or_create/index.md` — source policy, failure effect and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/openoptions/truncate_existing/index.md` — source policy, failure effect and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/assignment/index.md` — source value/lifetime contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/constructor/index.md` — source value/lifetime contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/destructor/index.md` — source value/lifetime contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/display/index.md` — source value/lifetime contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/empty/index.md` — source value/lifetime contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/equality/index.md` — source lexical/platform behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/extension/index.md` — source lexical/platform behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/filename/index.md` — source lexical/platform behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/from_utf8/index.md` — source lexical/platform behavior and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/index.md` — complete public interface, ownership and provider-dependent rules reviewed; build/check passed
- [x] `reference/files/types/path/inequality/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/is_absolute/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/is_relative/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/joined/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/lexically_normal/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/parent/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/path/to_utf8/index.md` — source lexical/platform contract and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/readlimit/assignment/index.md` — source bound/value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/readlimit/bytes/index.md` — source bound/value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/readlimit/constructor/index.md` — source bound/value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/readlimit/equality/index.md` — source bound/value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/readlimit/index.md` — public interface and allocation-bound scope reviewed; build/check passed
- [x] `reference/files/types/readlimit/maximum/index.md` — source bound/value semantics and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/assignment/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/constructor/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/ignore_missing/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/index.md` — public policy interface and recursive-removal limits reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/missing_path_policy/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/removetreeoptions/require_existing/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/renameoptions/assignment/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/renameoptions/constructor/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/renameoptions/index.md` — public interface, actual rename API and platform limits reviewed; build/check passed
- [x] `reference/files/types/renameoptions/replace/index.md` — source policy and compiled fragment reviewed; build/check passed
- [x] `reference/files/types/writeoptions/assignment/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/constructor/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/create_new/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/create_or_replace/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/destination_policy/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/index.md` — public interface, policy contract, example and links reviewed; fragment compiled; build/check passed
- [x] `reference/files/types/writeoptions/replace_existing/index.md` — source declaration, contract, example and links reviewed; fragment compiled; build/check passed

### API reference / http (27)

- [x] `reference/http/errors/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/errors/invalid_message/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/errors/invalid_session_state/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/errors/invalid_transport_provider/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/errors/message_too_large/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/errors/unsupported_message/index.md` — identity, operation behavior, source links and example reviewed; fragment compiled; build/check passed
- [x] `reference/http/functions/accept/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/accept_persistent/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/exchange/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/https_accept/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/https_exchange/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/https_handshake/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/https_handshake_persistent/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/functions/index.md` — declaration, preparation, ownership, deadline and source reviewed; example compiled; build/check passed
- [x] `reference/http/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/exchangeoptions/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/headerfield/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/httpsserversession/index.md` — public methods, lifecycle, ownership, TLS role and source reviewed; usage fragment compiled; build/check passed
- [x] `reference/http/types/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/limits/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/persistentserversession/index.md` — public methods, lifecycle, ownership, TLS role and source reviewed; usage fragment compiled; build/check passed
- [x] `reference/http/types/request/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/response/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/serveroptions/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/serversession/index.md` — public methods, lifecycle, ownership, TLS role and source reviewed; usage fragment compiled; build/check passed
- [x] `reference/http/types/streambodychunk/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/http/types/streamrequesthead/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed

### API reference / index.md (1)

- [x] `reference/index.md` — scope, links, source references and coverage guidance reviewed; build/check passed

### API reference / network (37)

- [x] `reference/network/enums/addressfamily/index.md` — enum identity, platform caveat and source reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/enums/index.md` — enum identity, platform caveat and source reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/errors/address_in_use/index.md` — native mapping, operation consequence, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/address_unavailable/index.md` — native mapping, operation consequence, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/close_failed/index.md` — native mapping, operation consequence, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/connection_aborted/index.md` — native mapping, operation consequence, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/connection_refused/index.md` — native mapping, operation consequence, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/connection_reset/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/host_unreachable/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/index.md` — all 21 identities, outcomes, source and fragment reviewed; compiled; build/check passed
- [x] `reference/network/errors/invalid_address/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/invalid_port/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/io_failure/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/network_unreachable/index.md` — identity, producing operation, outcome and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/operation_in_progress/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/peer_closed/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/permission_denied/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/provider_in_use/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/provider_stopped/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/resource_exhausted/index.md` — state, operation result, recovery and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/timed_out/index.md` — identity, lifecycle, backend behavior and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/transport_owned/index.md` — identity, lifecycle, backend behavior and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/unsupported/index.md` — identity, lifecycle, backend behavior and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/errors/write_shutdown/index.md` — identity, lifecycle, backend behavior and source reviewed; fragment compiled; build/check passed
- [x] `reference/network/functions/index.md` — declaration, execution, ownership, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/functions/run/index.md` — declaration, execution, ownership, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/address/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/endpoint/index.md` — public contract, source, links and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/index.md` — public declaration, operation or option contract, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/listenoptions/index.md` — public declaration, operation or option contract, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/operation-awaiter/index.md` — public declaration, operation or option contract, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/operation/index.md` — public declaration, operation or option contract, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/operationoptions/index.md` — public declaration, operation or option contract, source and example reviewed; fragment compiled where applicable; build/check passed
- [x] `reference/network/types/provider/index.md` — public lifecycle, ownership, concurrency, source and example reviewed; fragment compiled; build/check passed
- [x] `reference/network/types/tcpconnection/index.md` — public lifecycle, ownership, concurrency, source and example reviewed; fragment compiled; build/check passed
- [x] `reference/network/types/tcplistener/index.md` — public lifecycle, ownership, concurrency, source and example reviewed; fragment compiled; build/check passed

### API reference / process (39)

- [x] `reference/process/enums/exitkind/index.md` — enum declaration, platform mapping, source and example reviewed; compiled where applicable; build/check passed
- [x] `reference/process/enums/index.md` — enum declaration, platform mapping, source and example reviewed; compiled where applicable; build/check passed
- [x] `reference/process/errors/access_denied/index.md` — source identity, failure stage, recovery and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/already_exited/index.md` — source identity, failure stage, recovery and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/broken_pipe/index.md` — source identity, failure stage, recovery and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/close_failed/index.md` — source identity, failure stage, recovery and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/executable_not_found/index.md` — source identity, failure stage, recovery and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/index.md` — inventory, source and example reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/invalid_argument/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/invalid_environment/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/invalid_stdio/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/invalid_working_directory/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/not_executable/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/observation_lost/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/pipe_already_transferred/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/pipe_read_failed/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/resource_exhausted/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/spawn_failed/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/stdio_not_piped/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/termination_failed/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/unsupported_capability/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/wait_failed/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/errors/wait_timed_out/index.md` — declaration and call sites reviewed; fragment compiled; build/check passed
- [x] `reference/process/functions/index.md` — public inventory and behavior reviewed; fragments compiled where applicable; build/check passed
- [x] `reference/process/functions/spawn/index.md` — public inventory and behavior reviewed; fragments compiled where applicable; build/check passed
- [x] `reference/process/index.md` — public inventory and behavior reviewed; fragments compiled where applicable; build/check passed
- [x] `reference/process/types/childinput/index.md` — complete interface and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/childoutput/index.md` — complete interface and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/environment/index.md` — complete interface, resolution and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/executable/index.md` — complete interface, resolution and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/exitstatus/index.md` — complete interface and outcome/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/index.md` — public inventory and behavior reviewed; fragments compiled where applicable; build/check passed
- [x] `reference/process/types/process/index.md` — complete interface, lifecycle and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/processid/index.md` — complete interface and outcome/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/processspec/index.md` — complete interface, lifecycle and ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/standarderror/index.md` — complete policy and borrowed file contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/standardinput/index.md` — complete policy and borrowed file contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/standardoutput/index.md` — complete policy and borrowed file contract reviewed; fragment compiled; build/check passed
- [x] `reference/process/types/waitoptions/index.md` — complete interface and outcome/lifetime contract reviewed; fragment compiled; build/check passed

### API reference / standard (27)

- [x] `reference/standard/enums/completionstatus/index.md` — declaration and terminal-state semantics reviewed; fragment compiled; build/check passed
- [x] `reference/standard/enums/index.md` — declaration and terminal-state semantics reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/index.md` — identities and emission paths reviewed; example compiled; build/check passed
- [x] `reference/standard/errors/end_of_input/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/invalid_syntax/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/numeric_range/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/read_failure/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/prompt_failure/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/errors/resource_limit/index.md` — new individual identity reference, emission path reviewed; fragment compiled; build/check passed
- [x] `reference/standard/functions/args/index.md` — declaration and behavior reviewed; fragment compiled; build/check passed
- [x] `reference/standard/functions/index.md` — declaration and behavior reviewed; fragment compiled; build/check passed
- [x] `reference/standard/functions/input/index.md` — declaration and behavior reviewed; fragment compiled; build/check passed
- [x] `reference/standard/functions/print/index.md` — declaration and behavior reviewed; fragment compiled; build/check passed
- [x] `reference/standard/index.md` — public inventory and borrow/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/arguments-iterator/index.md` — public inventory and borrow/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/arguments/index.md` — public inventory and borrow/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/cancellationregistration/index.md` — complete interface and callback lifecycle reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/cancellationsource/index.md` — complete interface and callback lifecycle reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/cancellationtoken/index.md` — complete interface and callback lifecycle reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/completion-void/index.md` — full public declaration and outcome contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/completion/index.md` — full public declaration and outcome contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/deadline/index.md` — public interface and value contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/duration/index.md` — public interface and value contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/error-context/index.md` — public interface and value contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/error/index.md` — public declaration and identity/ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/erroridentity/index.md` — public declaration and identity/ownership contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/index.md` — public inventory and borrow/lifetime contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/monotonicclock/index.md` — clock/instant interface and arithmetic contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/monotonicinstant/index.md` — clock/instant interface and arithmetic contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/result-void/index.md` — full public declaration and consumed-state contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/result/index.md` — full public declaration and consumed-state contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/wallclock/index.md` — clock/instant interface and arithmetic contract reviewed; fragment compiled; build/check passed
- [x] `reference/standard/types/wallinstant/index.md` — clock/instant interface and arithmetic contract reviewed; fragment compiled; build/check passed

### API reference / tls (23)

- [x] `reference/tls/enums/index.md` — source and contract reviewed; examples compiled where present; build/check passed
- [x] `reference/tls/enums/peeridentitykind/index.md` — source and contract reviewed; examples compiled where present; build/check passed
- [x] `reference/tls/enums/tlsversion/index.md` — source and contract reviewed; examples compiled where present; build/check passed
- [x] `reference/tls/errors/authentication_failed/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/backend_failure/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/channel_closed/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/invalid_configuration/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/operation_conflict/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/peer_closed/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/peer_identity_mismatch/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/peer_truncated/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/protocol_failure/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/resource_limit/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/errors/transport_failure/index.md` — emission paths and recovery reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/peeridentity/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/tlschannel/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/tlsclientconfig/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/tlsclientoptions/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/tlsserverconfig/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed
- [x] `reference/tls/types/tlsserveroptions/index.md` — source and contracts reviewed; fragments compiled where present; build/check passed

### Diagnostics (41)

- [x] `diagnostics/A0000/index.md` — catalog and emission reviewed; examples qualified; build/check passed
- [x] `diagnostics/B0000/index.md` — catalog and emission reviewed; examples qualified; build/check passed
- [x] `diagnostics/B1001/index.md` — catalog and emission reviewed; examples qualified; build/check passed
- [x] `diagnostics/C0000/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C1001/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C1002/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C2001/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C2002/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C3001/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C4001/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C4002/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C4003/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C4004/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/C5001/index.md` — catalog and classification reviewed; example validated with installed CLI; build/check passed
- [x] `diagnostics/G0000/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/G1001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/L0000/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/L1001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/L2001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/M0000/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/M1001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/M1002/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/P0000/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/P1001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/P1002/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/R0000/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R1001/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R1002/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R1004/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R2001/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R2002/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R3001/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R3002/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R3003/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R4001/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/R4002/index.md` — runtime evidence and limits reviewed; examples validated where safe and applicable; build/check passed
- [x] `diagnostics/T0000/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/T1001/index.md` — catalog, evidence and limits reviewed; safe examples validated where applicable; build/check passed
- [x] `diagnostics/classification/index.md` — architecture, navigation and examples reviewed; build/check passed
- [x] `diagnostics/index.md` — architecture, navigation and examples reviewed; build/check passed
- [x] `diagnostics/presentation/index.md` — architecture, navigation and examples reviewed; build/check passed

### Domains / concurrency (10)

- [x] `domains/concurrency/api-reference.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/cancellation-deadlines.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/capacity-and-shutdown.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/correctness-and-troubleshooting.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/execution-model.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/getting-started.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/index.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/ownership-and-synchronization.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/platform-support.md` — source contracts and editorial reviewed; examples validated where present; build/check passed
- [x] `domains/concurrency/results-and-notifications.md` — source contracts and editorial reviewed; examples validated where present; build/check passed

### Domains / files (20)

- [x] `domains/files/api-reference.md` — reviewed public header inventory and build target; added pinned source and related links; build/check passed
- [x] `domains/files/concurrency-and-consistency.md` — reviewed shared-state, append, atomicity and defect claims; added pinned source and related links; build/check passed
- [x] `domains/files/copying-and-renaming.md` — reviewed policy, cleanup and integrity defect claims; added pinned source and related links; build/check passed
- [x] `domains/files/directories.md` — reviewed traversal, ownership and platform contracts; added pinned source and related links; build/check passed
- [x] `domains/files/error-handling.md` — reviewed all identities, failure and rollback contracts; added pinned source and related links; build/check passed
- [x] `domains/files/file-positioning.md` — reviewed seek semantics and provider limits; corrected source file attribution; build/check passed
- [x] `domains/files/getting-started.md` — reviewed program, manifest and error contracts; added pinned source and related links; build/check passed
- [x] `domains/files/guarantees-and-limitations.md` — reviewed contract and known defect boundaries; added pinned source and related links; build/check passed
- [x] `domains/files/index.md` — reviewed overview and platform positioning; added pinned source and related links; build/check passed
- [x] `domains/files/memory-and-performance.md` — reviewed allocation, I/O and complexity claims; added pinned source and related links; build/check passed
- [x] `domains/files/metadata.md` — reviewed lookup, timestamp and provider limits; added pinned source and related links; build/check passed
- [x] `domains/files/opening-files.md` — reviewed policy matrix, descriptor ownership and native limitations; added pinned source and related links; build/check passed
- [x] `domains/files/paths.md` — reviewed lexical and encoding contracts; removed audit-count prose and added pinned source and related links; build/check passed
- [x] `domains/files/platform-support.md` — reviewed provider matrix; replaced internal test-fixture details with public validation status; added pinned source and related links; build/check passed
- [x] `domains/files/reading-files.md` — reviewed limits, EOF and UTF-8 contracts; added pinned source and related links; build/check passed
- [x] `domains/files/removing.md` — reviewed destructive operation and partial-failure contracts; added pinned source and related links; build/check passed
- [x] `domains/files/resource-ownership.md` — reviewed handle and iterator lifecycle contracts; added pinned source and related links; build/check passed
- [x] `domains/files/security.md` — reviewed trust and descriptor inheritance boundaries; removed stale Process and test-fixture prose; build/check passed
- [x] `domains/files/streaming-io.md` — reviewed partial I/O, EOF and buffer lifetime; added pinned source and related links; build/check passed
- [x] `domains/files/writing-files.md` — reviewed write policy, partial failure and durability contracts; added pinned source and related links; build/check passed

### Domains / http (18)

- [x] `domains/http/api-reference.md` — reviewed public inventory and parser boundary against headers; build/check passed
- [x] `domains/http/cancellation-and-deadlines.md` — reviewed operation lifetime and cancellation contracts; added compiled deadline fragment; build/check passed
- [x] `domains/http/errors-and-troubleshooting.md` — reviewed error layer classification; added compiled Completion handling fragment; build/check passed
- [x] `domains/http/framing-and-limits.md` — reviewed parser and limit claims; added compiled configuration fragment; build/check passed
- [x] `domains/http/getting-started.md` — removed unrelated invalid mode; rebuilt and ran both peer roles; updated evidence hash; build/check passed
- [x] `domains/http/https-and-security.md` — reviewed transport and authentication boundary; added compiled trust configuration fragment; build/check passed
- [x] `domains/http/https-getting-started.md` — reviewed authenticated loopback example, certificate prerequisites and actual transcripts; existing execution evidence checked; build/check passed
- [x] `domains/http/index.md` — reviewed protocol positioning, supported scope and navigation; build/check passed
- [x] `domains/http/interoperability-and-platform.md` — reviewed independent peer and platform claims; removed internal test inventory and added build source link; build/check passed
- [x] `domains/http/messages-and-headers.md` — reviewed owned values, validation and target contracts; added compiled message fragment; build/check passed
- [x] `domains/http/ownership-and-concurrency.md` — reviewed snapshot and borrow lifetimes; added compiled terminal-read fragment; build/check passed
- [x] `domains/http/persistence-and-streaming.md` — reviewed serial phases and framing; added compiled response-head fragment; build/check passed
- [x] `domains/http/production-considerations.md` — reviewed limits and shutdown policy; added resource responsibility table; build/check passed
- [x] `domains/http/protocol-model.md` — reviewed version and status semantics; added protocol status class table; build/check passed
- [x] `domains/http/protocol-security.md` — reviewed parser, trust and resource boundaries; removed internal test prose; build/check passed
- [x] `domains/http/sessions-and-execution.md` — reviewed lazy operation and one-shot lifecycle; added compiled exchange fragment; build/check passed
- [x] `domains/http/shutdown-and-closure.md` — reviewed HTTP, TCP and TLS completion boundaries; build/check passed
- [x] `domains/http/streaming-example.md` — reviewed persistent state sequence and native example evidence; build/check passed

### Domains / index.md (1)

- [x] `domains/index.md` — individually reviewed; build/check passed

### Domains / network (15)

- [x] `domains/network/addresses-and-endpoints.md` — reviewed numeric address contracts; simplified to validated direct-source example; build/check passed
- [x] `domains/network/api-reference.md` — reviewed public identity inventory and header boundaries; build/check passed
- [x] `domains/network/cancellation-and-deadlines.md` — reviewed terminal arbitration and cleanup; simplified to validated direct-source example; build/check passed
- [x] `domains/network/connections-and-listeners.md` — reviewed bind, accept and ownership contracts; added compiled bind fragment; build/check passed
- [x] `domains/network/getting-started.md` — reviewed local TCP lifecycle; simplified to validated direct-source example; build/check passed
- [x] `domains/network/index.md` — reviewed general-purpose positioning and domain boundaries; build/check passed
- [x] `domains/network/operation-outcomes.md` — reviewed nested Result/Completion and partial progress; added compiled receive fragment; build/check passed
- [x] `domains/network/ownership-and-concurrency.md` — reviewed per-direction overlap and handle lifetime; build/check passed
- [x] `domains/network/platform-support.md` — reviewed configured backends and validation limits; removed internal test inventory; build/check passed
- [x] `domains/network/providers-and-progress.md` — reviewed cooperative and background progress; replaced internal experiment prose with compiled polling fragment; build/check passed
- [x] `domains/network/resource-limits.md` — reviewed backpressure and admission contracts; added scoped resource table; build/check passed
- [x] `domains/network/security.md` — reviewed plaintext, loopback and peer identity boundaries; build/check passed
- [x] `domains/network/shutdown-and-cleanup.md` — reviewed half-close and provider dependencies; added lifecycle effect table; build/check passed
- [x] `domains/network/streams-and-framing.md` — reviewed byte-stream semantics; added compiled fixed-record receive fragment; build/check passed
- [x] `domains/network/troubleshooting.md` — reviewed failure classifications and recovery guidance; build/check passed

### Domains / process (12)

- [x] `domains/process/api-reference.md` — reviewed public identity inventory and header boundaries; build/check passed
- [x] `domains/process/cancellation-and-deadlines.md` — reviewed wait-only cancellation and child cleanup; existing example evidence checked; build/check passed
- [x] `domains/process/environment-and-directory.md` — reviewed environment and cwd contracts; added compiled configuration fragment; build/check passed
- [x] `domains/process/executables-and-arguments.md` — reviewed executable resolution and argument boundaries; added compiled search-path fragment; build/check passed
- [x] `domains/process/getting-started.md` — reviewed self-launch and two-target examples; simplified self-launch to validated direct execution; build/check passed
- [x] `domains/process/index.md` — reviewed process boundary, lifecycle, contract categories and source links; build/check passed
- [x] `domains/process/ownership-and-thread-safety.md` — reviewed per-object ownership and synchronization against public headers; build/check passed
- [x] `domains/process/platform-security.md` — reviewed provider distinctions, unsupported features and trust boundary; build/check passed
- [x] `domains/process/streams-and-pipes.md` — reviewed pipe and deadlock contracts; ran direct single-file example and verified transcript; build/check passed
- [x] `domains/process/termination-and-cleanup.md` — reviewed forced termination, reaper and resource release against providers; build/check passed
- [x] `domains/process/troubleshooting.md` — reviewed error boundaries; ran direct single-file example and verified transcript; build/check passed
- [x] `domains/process/waiting-and-outcomes.md` — reviewed blocking wait, status cache and completion race contracts; build/check passed

### Domains / tls (14)

- [x] `domains/tls/api-reference.md` — reviewed public inventory and source links; build/check passed
- [x] `domains/tls/cancellation-and-deadlines.md` — reviewed interruption and retirement; added syntax-checked deadline fragment; build/check passed
- [x] `domains/tls/certificates-and-identity.md` — reviewed chain and identity distinction; added syntax-checked trust fragment; build/check passed
- [x] `domains/tls/configuration-and-trust.md` — reviewed option defaults, OpenSSL policy and compiled fragments; build/check passed
- [x] `domains/tls/getting-started.md` — reviewed authenticated two-process example and recorded example evidence; build/check passed
- [x] `domains/tls/handshake-and-lifecycle.md` — reviewed handshake phases and failed-channel retirement; build/check passed
- [x] `domains/tls/index.md` — reviewed general secure-transport positioning and dependencies; build/check passed
- [x] `domains/tls/ownership-and-concurrency.md` — reviewed transport lease and simultaneous-operation limits; build/check passed
- [x] `domains/tls/production-considerations.md` — reviewed trust lifecycle, resource and provider limits; build/check passed
- [x] `domains/tls/provider-and-platform.md` — checked OpenSSL version gate and component boundaries in source; build/check passed
- [x] `domains/tls/secure-streams.md` — reviewed transfer boundary, partial progress and limits; build/check passed
- [x] `domains/tls/security-model.md` — reviewed authentication and authorization boundaries; build/check passed
- [x] `domains/tls/shutdown-and-truncation.md` — reviewed alert and transport closure semantics; build/check passed
- [x] `domains/tls/troubleshooting.md` — reviewed failure meanings and recovery guidance; build/check passed

### Index.Md (1)

- [x] `index.md` — removed stale reference-coverage claims and verified navigation; build/check passed

### Installation (3)

- [x] `installation/index.md` — reviewed archive, SDK and external tool boundaries; build/check passed
- [x] `installation/migration/index.md` — reviewed version-specific uninstall distinctions; build/check passed
- [x] `installation/verification/index.md` — reviewed signed manifest and provenance distinctions; build/check passed

### Learn (3)

- [x] `learn/first-program/index.md` — compiled and ran cold/warm direct-source example; added actual transcript; build/check passed
- [x] `learn/first-project/index.md` — created and ran native project, corrected actual target name/transcript; build/check passed
- [x] `learn/index.md` — removed stale reference-depth claim and checked learning route; build/check passed

### Platforms (1)

- [x] `platforms/index.md` — reviewed host/target qualification boundaries; build/check passed

### Specifications (1)

- [x] `specifications/index.md` — reviewed normative/publication boundaries; build/check passed

### Standard (6)

- [x] `standard/arguments/index.md` — reviewed borrowed view and argument-boundary example; build/check passed
- [x] `standard/completion-cancellation/index.md` — reviewed completion states and callback lifecycle; build/check passed
- [x] `standard/index.md` — reviewed Standard cross-domain model and platform boundary; build/check passed
- [x] `standard/input-output/index.md` — reviewed stream and input contracts; linked individual input error pages; build/check passed
- [x] `standard/results-errors/index.md` — reviewed result, error identity and propagation semantics; build/check passed
- [x] `standard/time/index.md` — reviewed clocks, checked arithmetic and deadlines; corrected source file links; build/check passed

### Toolchain (29)

- [x] `toolchain/build-system/index.md` — reviewed backend, discovery and cache boundaries against pinned CLI; build/check passed
- [x] `toolchain/commands/add/index.md` — compared options with installed help and reviewed package lifecycle; build/check passed
- [x] `toolchain/commands/build/index.md` — compared help and source; removed internal test narratives and redacted output; build/check passed
- [x] `toolchain/commands/dev/index.md` — compared help, watch and process lifecycle limits; build/check passed
- [x] `toolchain/commands/fmt/index.md` — compared help, formatter backend and output policy; build/check passed
- [x] `toolchain/commands/global/index.md` — reviewed shared options and environment; added pinned source links; build/check passed
- [x] `toolchain/commands/index.md` — reviewed command inventory and boundaries; added pinned source links; build/check passed
- [x] `toolchain/commands/init/index.md` — compared installed help, generated manifest and failure boundaries; build/check passed
- [x] `toolchain/commands/install/index.md` — compared installed help and lock/content contracts; build/check passed
- [x] `toolchain/commands/new/index.md` — compared installed help and generated project behavior; build/check passed
- [x] `toolchain/commands/plugin/index.md` — compared installed help and manager source; replaced redacted fixture transcripts with reusable contract and focused output; build/check passed
- [x] `toolchain/commands/publish/index.md` — compared installed help and publication boundaries; removed test-specific claims; build/check passed
- [x] `toolchain/commands/remove/index.md` — compared installed help and graph-pruning contract; build/check passed
- [x] `toolchain/commands/run/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/commands/test/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/commands/update/index.md` — compared installed help and graph-resolution contract; build/check passed
- [x] `toolchain/commands/upgrade/index.md` — reviewed experimental managed-install limitation; build/check passed
- [x] `toolchain/dependencies/index.md` — reviewed graph and lock contracts; added pinned source and related links; build/check passed
- [x] `toolchain/distributions/index.md` — reviewed host/SDK distribution model; added pinned source and related links; build/check passed
- [x] `toolchain/index.md` — reviewed platform/backend positioning and added pinned source links; build/check passed
- [x] `toolchain/manifests/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/publishing-toml/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/registries-toml/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/vix-lock/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/vix-package-toml/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/vix-plugin-toml/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/manifests/vix-toml/index.md` — individually reviewed against pinned CLI and installed behavior; build/check passed
- [x] `toolchain/plugins/index.md` — reviewed executable-plugin ownership and trust boundary; added pinned source and related links; build/check passed
- [x] `toolchain/registry/index.md` — reviewed metadata trust, lifecycle and publication separation; build/check passed

### General website pages

- [x] `content/pages/community/index.md` — individually reviewed; build/check passed
- [x] `content/pages/downloads/archive/index.md` — individually reviewed; build/check passed
- [x] `content/pages/downloads/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/benchmarks/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/decisions/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/papers/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/proposals/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/reports/index.md` — individually reviewed; build/check passed
- [x] `content/pages/engineering/reports/vix-3-0-0-qualification/index.md` — individually reviewed; build/check passed
- [x] `content/pages/index.md` — individually reviewed; build/check passed
- [x] `content/pages/news/index.md` — individually reviewed; build/check passed

### Unpublished drafts

Review classification and leakage; do not count drafts as published page revisions.

- [x] `src/content/docs/_drafts/domains/concurrency/replacement-overview.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/domains/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/domains/network/replacement-overview.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/domains/process/replacement-overview.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/internals/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/internals/providers.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/learn/first-program.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/learn/getting-started.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/learn/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/learn/programming-model.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/learn/working-with-projects.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/portability/android.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/portability/core.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/portability/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/portability/native.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/portability/webassembly.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/building-and-running.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/creating-projects.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/dependencies.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/publishing-packages.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/projects/testing.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/cli.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/concurrency.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/files/alternative-overview.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/network.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/process.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/standard/alternative-overview.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/reference/standard/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/errors/error-identity.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/errors/error-propagation.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/errors/error.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/errors/index.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/getting-started.md` — classified as unpublished draft or historical alternative; excluded by publication check
- [x] `src/content/docs/_drafts/standard/index.md` — classified as unpublished draft or historical alternative; excluded by publication check

## Findings and unresolved work

- Initial architecture and source inventory complete. Individual page review and source comparison are pending.
- Existing reference inventory checks cover identity presence and routes; declaration accuracy and editorial completeness require further review.
- Initial reference scan found 61 type pages showing a forward declaration; 11 public struct and three TLS class pages have been corrected, all 61 initial candidate pages have been inspected and no forward-declaration-only reference remains. A heuristic scan found 59 link-only Example sections and 267 pages without a level-two Example heading; these are review candidates, not verified defects.
- HTTP value-reference boilerplate inaccurately described vectors on `HeaderField` and `StreamBodyChunk`; five ownership paragraphs were corrected. Similar boilerplate elsewhere requires individual review.
- `scripts/check-links.mjs` now rejects local-only `href`/`src` navigation URLs, missing primary headings, and missing or Markdown-marked HTML titles; remaining external links still require review.
- Representative desktop TLS concept and mobile HTTP reference screenshots were inspected. A complete responsive, keyboard, theme, and copy-behavior review remains open.
- An initial scan found em dashes on 454 published source pages, mostly in source-reference labels. Editorial revision must assess each occurrence in context rather than globally replacing punctuation.
- A narrow scan found one generic `/tmp` fixture in a published manifest example; it is not a personal path. No `std::cout`, `std::cin`, `std::cerr`, or `<iostream>` occurrences were found in published Markdown by this scan.
- Initial technical revision is constrained by the mismatch between installed CLI and source checkout. Record CLI execution evidence separately.
- All non-Linux platform behavior remains unverified in this local environment.

## Change log

- 2026-12-15: corrected CancellationRegistration interface excerpt and compiled reset fragment; batch build/check passed.

- 2026-12-15: corrected MonotonicInstant and WallInstant public interface excerpts and compiled time fragments; batch build/check passed.

- 2026-12-15: corrected three HTTP session interface excerpts and usage fragments; audited-source and CLI-matched SDK syntax checks and batch build/check passed. The unrelated `/usr/local/include` HTTP header lacks PersistentServerSession, so it must not be used to qualify the installed CLI.

- 2026-12-15: corrected ChildInput and ChildOutput public interface excerpts, compiled borrowed-buffer fragments and passed batch build/check.

- 2026-12-15: corrected Environment and Executable interface excerpts, compiled configuration fragments and passed batch build/check.

- 2026-12-15: corrected StandardInput, StandardOutput and StandardError interface excerpts and added compiled policy fragments. Corrected a proposed streams link before batch build/check passed.

- 2026-12-15: corrected OpenOptions and WriteOptions public interface excerpts, added compiled policy fragments, and passed batch build/check.

- 2026-12-15: corrected three Files policy type declarations and added compiled factory fragments; batch build/check passed.

- 2026-12-15: corrected three Files value-type declarations and added compiled fragments. The Files inventory checker initially required the old forward declarations; it now accepts an expanded public type definition, and batch build/check passed.

- 2026-12-15: corrected Arguments and nested iterator public interface excerpts and compiled borrowing fragments; batch build/check passed.

- 2026-12-15: corrected CancellationSource and CancellationToken public interface excerpts and compiled fragments; direct CLI check printed `true false true 1`; batch build/check passed.

- 2026-12-15: corrected WaitOptions public interface excerpt and compiled deadline fragment; batch build/check passed.

- 2026-12-15: corrected ExitStatus public interface excerpt, added compiled status-inspection fragment and passed batch build/check.

- 2026-12-15: corrected ProcessId public interface excerpt and added a compiled identifier fragment; batch build/check passed.

- 2026-12-15: corrected two Standard clock class declarations and examples; fragments compiled and batch build/check passed.

- 2026-12-15: completed stage 2 positioning audit across published sources and inspected all major overview introductions. This does not complete their page-level technical review.

- 2026-12-15: corrected Concurrency `WorkOptions` and `ExecutionResource::Options` declarations and examples; fragments compiled; website batch build/check passed.

- 2026-12-15: corrected two Network option struct declarations and examples; fragments compiled. Initial link check found a wrong `Provider::listen()` route, corrected before the batch build/check passed.

- 2026-12-15: created baseline inventory and revision stages; no page marked fully reviewed.
- 2026-12-15: resumed revision; verified publication inventory against source tree and completed stage 1.
- 2026-12-15: corrected 11 TLS/HTTP public struct declarations, added focused examples to six reference pages, corrected five HTTP ownership paragraphs, compiled TLS and HTTP fragments, expanded the TLS configuration chapter, added local-link/title/heading checks, and created `DOCUMENTATION.md`. These pages remain partially reviewed until their full contracts, links, and presentation have been checked.
- 2026-12-15: added public interface excerpts and compiled usage fragments for three TLS class references.
- 2026-12-15: corrected `Error::Context` and `input()` declaration formatting and compiled their new fragments. `npm run build`, `npm run check`, and `git diff --check` passed. No full-site completion claim is made.
