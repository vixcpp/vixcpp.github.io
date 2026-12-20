# Internationalization and French localization checklist

This file and `i18n-pages.json` are engineering records. Neither is published.

Baseline, 2026-12-20: `main` at `240adc46073d9d4551d38798881fc6fe44970c06`, clean working tree. `npm run build` passed and generated 673 English pages. `npm run check` passed. The canonical documentation source contains 515 published Markdown pages; 125 release pages are generated from release data. A new privacy page brings the current English count to 674.

Completion requires a reviewed French equivalent of every published English page. A route existing in `dist/fr/` alone is insufficient. The per-page inventory records translation, technical review, links, metadata, and final verification separately. Do not mark these complete without inspection.

## Implementation phases

- [x] Existing website audit and baseline validation
- [x] Published English page inventory
- [x] Internationalization architecture for translated Markdown routes
- [x] Locale configuration for English and French
- [x] Content translation architecture for published Markdown routes
- [x] Shared interface translations
- [x] Language selector, including explicit unavailable state and fragment/query preservation
- [x] Main website pages
- [x] Installation and platform documentation
- [x] Standard documentation
- [x] Files documentation
- [x] Concurrency documentation
- [x] Process documentation
- [x] Network documentation
- [x] TLS documentation
- [x] HTTP documentation
- [x] Toolchain documentation
- [x] Manifest documentation
- [x] Package management documentation
- [x] Registry documentation
- [x] Plugin documentation
- [x] API reference
- [x] Diagnostics
- [x] Specifications
- [x] Portability
- [x] Projects
- [x] Internals
- [x] Learn
- [x] Engineering publications
- [x] News publications
- [x] Generated release pages
- [x] Search localization
- [x] Sitemap and SEO
- [x] Google Analytics restoration in shared client, with affirmative choice and production guard; production event collection remains unverified
- [x] Accessibility
- [x] Desktop and mobile validation
- [x] Automated regression tests
- [x] Initial contributor documentation in `I18N.md`; revisit after coverage completion
- [x] Completion report
- [x] Commit and push to `origin/main`; Vercel deployment and sampled production routes verified

## Findings and unresolved work

- The generator in `scripts/build.mjs` controls English Markdown, generated releases, search, feeds, sitemap, and the shared layout. The site uses one stylesheet and one client script.
- The baseline was English-only. The current generator emits separate English and French HTML, localized search indexes, language metadata and canonical URLs for published translations.
- The historical official Google tag used `G-1B67VYZMXF` in commit `26008f50a59c5d41b62713166cd95cd38f5cd9c6` and remained in the later V2.9 site. The current code restores that ID after affirmative consent and only on HTTPS production hosts. No production event collection has been verified.
- The French translation covers a substantial corpus: 515 canonical docs pages plus other website pages and generated releases. A local Llama 3 translation trial took 46 to 58 seconds for approximately 80 words and produced extraneous or incorrect technical text. It was not used for publication. Keep all declarations, code, URLs, commands, and terminal transcripts unchanged; review every page individually.
- Final generated output: 674 English and 674 French pages. Every route has a current French equivalent. The strict `npm run check:i18n` release gate passes with zero missing and zero outdated translations.
- `npm run build` and `npm run check` pass with published-route structural checks. Headless Chrome inspected the French homepage and documentation at desktop and mobile widths. CDP inspected all four published French routes at widths 390 and 1440 in light and dark themes, with no document-level horizontal overflow. The French documentation search returned localized results for `domaine`, the selector preserved `?source=test#domains` when switching to English, and a local page loaded no Google tag. Production Analytics, all untranslated routes, and complete browser coverage remain unverified.

## Phase 1: Vix Standard page review

Current published inventory: 6 Standard concept pages, 33 Standard reference pages, and 1 Specifications landing page that explains the current normative status. Every entry must pass the page-level acceptance checks in the request before it is marked complete.

2026-12-20 continuation: French prose has been written for `/docs/specifications/`, `/docs/standard/`, `/docs/standard/arguments/`, `/docs/standard/input-output/`, `/docs/reference/standard/`, `/docs/reference/standard/enums/`, `/docs/reference/standard/enums/completionstatus/`, `/docs/reference/standard/errors/`, all six individual input-error identities, `/docs/reference/standard/functions/`, `/docs/reference/standard/functions/args/`, `/docs/reference/standard/functions/input/`, `/docs/reference/standard/functions/print/`, `/docs/reference/standard/types/`, `/docs/reference/standard/types/wallclock/`, `/docs/reference/standard/types/monotonicclock/`, and `/docs/reference/standard/types/error-context/`. The 22 pages pass generated-route, code-fence, alternate-language, search and link checks. Two representative layouts were viewed in Chrome. Individual page acceptance remains open until the remaining review criteria are checked.

2026-12-20 Standard continuation batch: the remaining `Completion and cancellation` and `Time and deadlines` concept chapters, the existing `Results and errors` translation, the two argument references, and the three cancellation references are reviewed. Original code fences, link destinations and heading counts match; generated routes and i18n structure pass. The final ten Standard reference pages were then translated and verified. All 40 routes have current fingerprints, preserved code blocks and technical links, generated metadata and French search entries. Chrome checked five representative routes at 390 and 1440 pixels in both themes, 20 renders without document overflow; `échéance` returned French search results. `npm run build`, `npm run check`, the Standard reference check and `git diff --check` pass.

### Concepts and specification

- [x] `/docs/specifications/` — translated and verified
- [x] `/docs/standard/arguments/` — translated and verified
- [x] `/docs/standard/completion-cancellation/` — translated and verified
- [x] `/docs/standard/` — translated and verified
- [x] `/docs/standard/input-output/` — translated and verified
- [x] `/docs/standard/results-errors/` — translated and verified
- [x] `/docs/standard/time/` — translated and verified

### Public API reference

- [x] `/docs/reference/standard/enums/completionstatus/` — translated and verified
- [x] `/docs/reference/standard/enums/` — translated and verified
- [x] `/docs/reference/standard/errors/end_of_input/` — translated and verified
- [x] `/docs/reference/standard/errors/` — translated and verified
- [x] `/docs/reference/standard/errors/invalid_syntax/` — translated and verified
- [x] `/docs/reference/standard/errors/numeric_range/` — translated and verified
- [x] `/docs/reference/standard/errors/prompt_failure/` — translated and verified
- [x] `/docs/reference/standard/errors/read_failure/` — translated and verified
- [x] `/docs/reference/standard/errors/resource_limit/` — translated and verified
- [x] `/docs/reference/standard/functions/args/` — translated and verified
- [x] `/docs/reference/standard/functions/` — translated and verified
- [x] `/docs/reference/standard/functions/input/` — translated and verified
- [x] `/docs/reference/standard/functions/print/` — translated and verified
- [x] `/docs/reference/standard/` — translated and verified
- [x] `/docs/reference/standard/types/arguments-iterator/` — translated and verified
- [x] `/docs/reference/standard/types/arguments/` — translated and verified
- [x] `/docs/reference/standard/types/cancellationregistration/` — translated and verified
- [x] `/docs/reference/standard/types/cancellationsource/` — translated and verified
- [x] `/docs/reference/standard/types/cancellationtoken/` — translated and verified
- [x] `/docs/reference/standard/types/completion-void/` — translated and verified
- [x] `/docs/reference/standard/types/completion/` — translated and verified
- [x] `/docs/reference/standard/types/deadline/` — translated and verified
- [x] `/docs/reference/standard/types/duration/` — translated and verified
- [x] `/docs/reference/standard/types/error-context/` — translated and verified
- [x] `/docs/reference/standard/types/error/` — translated and verified
- [x] `/docs/reference/standard/types/erroridentity/` — translated and verified
- [x] `/docs/reference/standard/types/` — translated and verified
- [x] `/docs/reference/standard/types/monotonicclock/` — translated and verified
- [x] `/docs/reference/standard/types/monotonicinstant/` — translated and verified
- [x] `/docs/reference/standard/types/result-void/` — translated and verified
- [x] `/docs/reference/standard/types/result/` — translated and verified
- [x] `/docs/reference/standard/types/wallclock/` — translated and verified
- [x] `/docs/reference/standard/types/wallinstant/` — translated and verified

### Section gates

- [x] Preserved C++ declarations, code blocks, commands and terminal output on every Standard page.
- [x] Reviewed technical terminology, guarantees, errors, ownership, cancellation and deadlines.
- [x] Verified all 40 French routes, links, metadata, search entries and heading anchors.
- [x] Inspected representative Standard pages in a browser at desktop/mobile widths and both themes.
- [x] Passed `npm run build`, `npm run check`, the Standard-scoped i18n gate and `git diff --check`.
- [x] Recorded the remaining global translation count accurately.

## Phase 2: Files Domain page review

Published inventory: 20 Files concept chapters and 145 Files API reference pages. No separate published Files specification or portability page exists; the relevant material is within the Files chapters and references. Draft portability pages are excluded from publication.

First Files batch: the overview, Getting started, concept API overview, and three reference indexes are translated. Their code fences, link targets and heading counts match the English pages; generated routes, search, sitemap and alternates pass the structural i18n check. The entries remain open pending complete page acceptance.

Second Files batch: the reference landing page, error index, and seven enum references are translated. Code fences, link targets, and heading counts match their English sources; generated routes and link checks pass. The entries remain open pending complete page acceptance.

Third Files batch: the first ten individual error identity references are translated. Code fences, link targets, heading counts, generated routes, search entries, alternates and link checks pass. The entries remain open pending complete page acceptance.

Fourth Files batch: the next ten individual error identity references are translated and pass the same structural and link checks. The entries remain open pending complete page acceptance.

Fifth Files batch: the final nine individual error identity references are translated and pass the structural and link checks. All 29 published Files error identities now have French prose; page-level acceptance remains open.

Sixth Files batch: all 15 public function references are translated. Their code fences, link destinations, and heading counts match the English sources; generated route and link checks are pending this batch.

Seventh Files batch: 42 type and member references covering option policies and read limits are translated. Their declarations, code fences, links, and heading counts match the English sources.

Eighth Files batch: 30 references for `DirectoryEntry`, `DirectoryIterator`, `File`, and `FileInfo` are translated. Code fences, link destinations, and heading counts match the English pages; generated route and link checks pass.

Ninth Files batch: all 17 `Path` references are translated. All 145 Files API reference pages now have French prose. Declarations, code fences, link destinations, heading counts, generated routes, and internal links pass structural checks.

Tenth Files batch: `Paths`, `File positioning`, `Reading files`, and `Removing files and directories` are translated. Preserved code blocks, link destinations, and heading counts; generated routes and link checks pass.

Eleventh Files batch: `Metadata`, `Streaming I/O`, and `Resource ownership` are translated. Code blocks, links, headings, generated routes, and link checks pass.

Twelfth Files batch: `Opening files`, `Writing files`, and `Copying and renaming` are translated. Code blocks, links, headings, generated routes, and link checks pass.

Thirteenth Files batch: `Directories` and `Memory and performance` are translated. Code blocks, links, headings, generated routes, and link checks pass.

Fourteenth Files batch: `Security considerations` and `Error handling` are translated. Code blocks, links, headings, generated routes, and link checks pass.

Fifteenth Files batch: `Concurrency and consistency`, `Guarantees and limitations`, and `Platform support` are translated. All 165 Files routes have French prose. The original code fences, link destinations, and heading counts match the English sources. French Files navigation labels are complete. Every generated Files route has a French title, description, canonical, reciprocal alternates, search entry, and sitemap entry; internal links and source-link checks pass. Chrome inspected five representative Files routes at 390 and 1440 pixels in both themes (20 renders), with no document overflow; a French search for `répertoire` returned 15 French URLs. These browser checks are representative, while generated-output and structural checks cover all 165 routes. The global strict localization check remains open for 482 other pages.

### Concept chapters

- [x] `/docs/domains/files/api-reference/` — translated and verified
- [x] `/docs/domains/files/concurrency-and-consistency/` — translated and verified
- [x] `/docs/domains/files/copying-and-renaming/` — translated and verified
- [x] `/docs/domains/files/directories/` — translated and verified
- [x] `/docs/domains/files/error-handling/` — translated and verified
- [x] `/docs/domains/files/file-positioning/` — translated and verified
- [x] `/docs/domains/files/getting-started/` — translated and verified
- [x] `/docs/domains/files/guarantees-and-limitations/` — translated and verified
- [x] `/docs/domains/files/` — translated and verified
- [x] `/docs/domains/files/memory-and-performance/` — translated and verified
- [x] `/docs/domains/files/metadata/` — translated and verified
- [x] `/docs/domains/files/opening-files/` — translated and verified
- [x] `/docs/domains/files/paths/` — translated and verified
- [x] `/docs/domains/files/platform-support/` — translated and verified
- [x] `/docs/domains/files/reading-files/` — translated and verified
- [x] `/docs/domains/files/removing/` — translated and verified
- [x] `/docs/domains/files/resource-ownership/` — translated and verified
- [x] `/docs/domains/files/security/` — translated and verified
- [x] `/docs/domains/files/streaming-io/` — translated and verified
- [x] `/docs/domains/files/writing-files/` — translated and verified

### Public API reference

- [x] `/docs/reference/files/enums/destinationpolicy/` — translated and verified
- [x] `/docs/reference/files/enums/directoryentrytypehint/` — translated and verified
- [x] `/docs/reference/files/enums/fileaccess/` — translated and verified
- [x] `/docs/reference/files/enums/filetype/` — translated and verified
- [x] `/docs/reference/files/enums/` — translated and verified
- [x] `/docs/reference/files/enums/missingpathpolicy/` — translated and verified
- [x] `/docs/reference/files/enums/opendisposition/` — translated and verified
- [x] `/docs/reference/files/enums/seekorigin/` — translated and verified
- [x] `/docs/reference/files/errors/already_exists/` — translated and verified
- [x] `/docs/reference/files/errors/cleanup_failed/` — translated and verified
- [x] `/docs/reference/files/errors/close_failed/` — translated and verified
- [x] `/docs/reference/files/errors/copy_failed/` — translated and verified
- [x] `/docs/reference/files/errors/create_failed/` — translated and verified
- [x] `/docs/reference/files/errors/device_failure/` — translated and verified
- [x] `/docs/reference/files/errors/flush_failed/` — translated and verified
- [x] `/docs/reference/files/errors/` — translated and verified
- [x] `/docs/reference/files/errors/interrupted/` — translated and verified
- [x] `/docs/reference/files/errors/invalid_offset/` — translated and verified
- [x] `/docs/reference/files/errors/invalid_path/` — translated and verified
- [x] `/docs/reference/files/errors/invalid_utf8/` — translated and verified
- [x] `/docs/reference/files/errors/io_failure/` — translated and verified
- [x] `/docs/reference/files/errors/name_too_long/` — translated and verified
- [x] `/docs/reference/files/errors/no_space/` — translated and verified
- [x] `/docs/reference/files/errors/not_a_directory/` — translated and verified
- [x] `/docs/reference/files/errors/not_a_file/` — translated and verified
- [x] `/docs/reference/files/errors/not_found/` — translated and verified
- [x] `/docs/reference/files/errors/not_same_filesystem/` — translated and verified
- [x] `/docs/reference/files/errors/path_not_utf8/` — translated and verified
- [x] `/docs/reference/files/errors/permission_denied/` — translated and verified
- [x] `/docs/reference/files/errors/quota_exhausted/` — translated and verified
- [x] `/docs/reference/files/errors/read_failed/` — translated and verified
- [x] `/docs/reference/files/errors/read_only_filesystem/` — translated and verified
- [x] `/docs/reference/files/errors/remove_failed/` — translated and verified
- [x] `/docs/reference/files/errors/rename_failed/` — translated and verified
- [x] `/docs/reference/files/errors/resource_exhausted/` — translated and verified
- [x] `/docs/reference/files/errors/size_limit_exceeded/` — translated and verified
- [x] `/docs/reference/files/errors/symlink_not_allowed/` — translated and verified
- [x] `/docs/reference/files/errors/write_failed/` — translated and verified
- [x] `/docs/reference/files/functions/copy_file/` — translated and verified
- [x] `/docs/reference/files/functions/create_directories/` — translated and verified
- [x] `/docs/reference/files/functions/create_directory/` — translated and verified
- [x] `/docs/reference/files/functions/exists/` — translated and verified
- [x] `/docs/reference/files/functions/` — translated and verified
- [x] `/docs/reference/files/functions/info/` — translated and verified
- [x] `/docs/reference/files/functions/iterate/` — translated and verified
- [x] `/docs/reference/files/functions/open/` — translated and verified
- [x] `/docs/reference/files/functions/read_all/` — translated and verified
- [x] `/docs/reference/files/functions/read_utf8/` — translated and verified
- [x] `/docs/reference/files/functions/remove_directory/` — translated and verified
- [x] `/docs/reference/files/functions/remove_file/` — translated and verified
- [x] `/docs/reference/files/functions/remove_tree/` — translated and verified
- [x] `/docs/reference/files/functions/rename_replace/` — translated and verified
- [x] `/docs/reference/files/functions/write_all/` — translated and verified
- [x] `/docs/reference/files/functions/write_utf8/` — translated and verified
- [x] `/docs/reference/files/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/assignment/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/constructor/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/create_new/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/create_or_replace/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/destination_policy/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/` — translated and verified
- [x] `/docs/reference/files/types/copyoptions/replace_existing/` — translated and verified
- [x] `/docs/reference/files/types/directoryentry/assignment/` — translated and verified
- [x] `/docs/reference/files/types/directoryentry/constructor/` — translated and verified
- [x] `/docs/reference/files/types/directoryentry/` — translated and verified
- [x] `/docs/reference/files/types/directoryentry/path/` — translated and verified
- [x] `/docs/reference/files/types/directoryentry/type_hint/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/assignment/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/close/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/constructor/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/destructor/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/is_open/` — translated and verified
- [x] `/docs/reference/files/types/directoryiterator/next/` — translated and verified
- [x] `/docs/reference/files/types/file/access/` — translated and verified
- [x] `/docs/reference/files/types/file/assignment/` — translated and verified
- [x] `/docs/reference/files/types/file/close/` — translated and verified
- [x] `/docs/reference/files/types/file/constructor/` — translated and verified
- [x] `/docs/reference/files/types/file/destructor/` — translated and verified
- [x] `/docs/reference/files/types/file/disposition/` — translated and verified
- [x] `/docs/reference/files/types/file/flush/` — translated and verified
- [x] `/docs/reference/files/types/file/` — translated and verified
- [x] `/docs/reference/files/types/file/is_open/` — translated and verified
- [x] `/docs/reference/files/types/file/read_some/` — translated and verified
- [x] `/docs/reference/files/types/file/seek/` — translated and verified
- [x] `/docs/reference/files/types/file/tell/` — translated and verified
- [x] `/docs/reference/files/types/file/write_some/` — translated and verified
- [x] `/docs/reference/files/types/fileinfo/constructor/` — translated and verified
- [x] `/docs/reference/files/types/fileinfo/` — translated and verified
- [x] `/docs/reference/files/types/fileinfo/last_modified/` — translated and verified
- [x] `/docs/reference/files/types/fileinfo/size/` — translated and verified
- [x] `/docs/reference/files/types/fileinfo/type/` — translated and verified
- [x] `/docs/reference/files/types/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/access/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/append_existing/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/append_or_create/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/assignment/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/constructor/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/create_new/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/create_or_truncate/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/disposition/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/existing/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/open_or_create/` — translated and verified
- [x] `/docs/reference/files/types/openoptions/truncate_existing/` — translated and verified
- [x] `/docs/reference/files/types/path/assignment/` — translated and verified
- [x] `/docs/reference/files/types/path/constructor/` — translated and verified
- [x] `/docs/reference/files/types/path/destructor/` — translated and verified
- [x] `/docs/reference/files/types/path/display/` — translated and verified
- [x] `/docs/reference/files/types/path/empty/` — translated and verified
- [x] `/docs/reference/files/types/path/equality/` — translated and verified
- [x] `/docs/reference/files/types/path/extension/` — translated and verified
- [x] `/docs/reference/files/types/path/filename/` — translated and verified
- [x] `/docs/reference/files/types/path/from_utf8/` — translated and verified
- [x] `/docs/reference/files/types/path/` — translated and verified
- [x] `/docs/reference/files/types/path/inequality/` — translated and verified
- [x] `/docs/reference/files/types/path/is_absolute/` — translated and verified
- [x] `/docs/reference/files/types/path/is_relative/` — translated and verified
- [x] `/docs/reference/files/types/path/joined/` — translated and verified
- [x] `/docs/reference/files/types/path/lexically_normal/` — translated and verified
- [x] `/docs/reference/files/types/path/parent/` — translated and verified
- [x] `/docs/reference/files/types/path/to_utf8/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/assignment/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/bytes/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/constructor/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/equality/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/` — translated and verified
- [x] `/docs/reference/files/types/readlimit/maximum/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/assignment/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/constructor/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/ignore_missing/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/missing_path_policy/` — translated and verified
- [x] `/docs/reference/files/types/removetreeoptions/require_existing/` — translated and verified
- [x] `/docs/reference/files/types/renameoptions/assignment/` — translated and verified
- [x] `/docs/reference/files/types/renameoptions/constructor/` — translated and verified
- [x] `/docs/reference/files/types/renameoptions/` — translated and verified
- [x] `/docs/reference/files/types/renameoptions/replace/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/assignment/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/constructor/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/create_new/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/create_or_replace/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/destination_policy/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/` — translated and verified
- [x] `/docs/reference/files/types/writeoptions/replace_existing/` — translated and verified

### Section gates

- [x] All Files prose translated with unchanged code fences and technical identities.
- [x] All 165 translated routes generated and inventoried with current fingerprints.
- [x] Files navigation, links, search, metadata, and representative layouts validated.
- [x] `npm run build`, `npm run check`, and `git diff --check` pass.


## Phase 3: Process Domain page review

Published inventory: 12 Process concept chapters and 39 Process API reference pages, 51 routes in total. No separate Process-specific specification, portability page, or technical-status page is published; relevant contracts are within the Process chapters and reference. Standard was completed first, then Process.

First Process batch: API reference overview, ownership and thread safety, platform security, termination and cleanup, waiting and outcomes, and executables and arguments are translated. All six preserve code fences, link destinations and heading counts; generated routes and structural i18n checks pass. The remaining six concepts were completed in the next batch.

Second Process batch: the overview, cancellation/deadlines, Getting started, environment/working directory, streams/pipes, and troubleshooting are translated. All 12 Process concept chapters now have French prose; code fences, link destinations, heading counts, generated routes, and structural i18n checks pass. All 39 Process reference pages have since been translated and verified.

### Concept chapters

- [x] `/docs/domains/process/api-reference/` — translated and verified
- [x] `/docs/domains/process/cancellation-and-deadlines/` — translated and verified
- [x] `/docs/domains/process/environment-and-directory/` — translated and verified
- [x] `/docs/domains/process/executables-and-arguments/` — translated and verified
- [x] `/docs/domains/process/getting-started/` — translated and verified
- [x] `/docs/domains/process/` — translated and verified
- [x] `/docs/domains/process/ownership-and-thread-safety/` — translated and verified
- [x] `/docs/domains/process/platform-security/` — translated and verified
- [x] `/docs/domains/process/streams-and-pipes/` — translated and verified
- [x] `/docs/domains/process/termination-and-cleanup/` — translated and verified
- [x] `/docs/domains/process/troubleshooting/` — translated and verified
- [x] `/docs/domains/process/waiting-and-outcomes/` — translated and verified

### Public API reference

- [x] `/docs/reference/process/enums/exitkind/`
- [x] `/docs/reference/process/enums/`
- [x] `/docs/reference/process/errors/access_denied/`
- [x] `/docs/reference/process/errors/already_exited/`
- [x] `/docs/reference/process/errors/broken_pipe/`
- [x] `/docs/reference/process/errors/close_failed/`
- [x] `/docs/reference/process/errors/executable_not_found/`
- [x] `/docs/reference/process/errors/`
- [x] `/docs/reference/process/errors/invalid_argument/`
- [x] `/docs/reference/process/errors/invalid_environment/`
- [x] `/docs/reference/process/errors/invalid_stdio/`
- [x] `/docs/reference/process/errors/invalid_working_directory/`
- [x] `/docs/reference/process/errors/not_executable/`
- [x] `/docs/reference/process/errors/observation_lost/`
- [x] `/docs/reference/process/errors/pipe_already_transferred/`
- [x] `/docs/reference/process/errors/pipe_read_failed/`
- [x] `/docs/reference/process/errors/resource_exhausted/`
- [x] `/docs/reference/process/errors/spawn_failed/`
- [x] `/docs/reference/process/errors/stdio_not_piped/`
- [x] `/docs/reference/process/errors/termination_failed/`
- [x] `/docs/reference/process/errors/unsupported_capability/`
- [x] `/docs/reference/process/errors/wait_failed/`
- [x] `/docs/reference/process/errors/wait_timed_out/`
- [x] `/docs/reference/process/functions/`
- [x] `/docs/reference/process/functions/spawn/`
- [x] `/docs/reference/process/`
- [x] `/docs/reference/process/types/childinput/`
- [x] `/docs/reference/process/types/childoutput/`
- [x] `/docs/reference/process/types/environment/`
- [x] `/docs/reference/process/types/executable/`
- [x] `/docs/reference/process/types/exitstatus/`
- [x] `/docs/reference/process/types/`
- [x] `/docs/reference/process/types/process/`
- [x] `/docs/reference/process/types/processid/`
- [x] `/docs/reference/process/types/processspec/`
- [x] `/docs/reference/process/types/standarderror/`
- [x] `/docs/reference/process/types/standardinput/`
- [x] `/docs/reference/process/types/standardoutput/`
- [x] `/docs/reference/process/types/waitoptions/`

### Section gates

- [x] All Process prose translated with unchanged declarations, code fences and technical identities.
- [x] All 51 routes generated and inventoried with current fingerprints.
- [x] French Process navigation, links, search, metadata and representative layouts validated.
- [x] `npm run build`, `npm run check` and `git diff --check` pass.


## Phase 4: Network Domain page review

Published inventory: 15 concept pages and 37 API reference pages, 52 routes. No independent Network-specific specification, portability, or technical-status route appears in the current published inventory. Preserve all public declarations, code blocks and source links.

### Concept pages

- [x] `/docs/domains/network/addresses-and-endpoints/` — translated and verified
- [x] `/docs/domains/network/api-reference/` — translated and verified
- [x] `/docs/domains/network/cancellation-and-deadlines/` — translated and verified
- [x] `/docs/domains/network/connections-and-listeners/` — translated and verified
- [x] `/docs/domains/network/getting-started/` — translated and verified
- [x] `/docs/domains/network/` — translated and verified
- [x] `/docs/domains/network/operation-outcomes/` — translated and verified
- [x] `/docs/domains/network/ownership-and-concurrency/` — translated and verified
- [x] `/docs/domains/network/platform-support/` — translated and verified
- [x] `/docs/domains/network/providers-and-progress/` — translated and verified
- [x] `/docs/domains/network/resource-limits/` — translated and verified
- [x] `/docs/domains/network/security/` — translated and verified
- [x] `/docs/domains/network/shutdown-and-cleanup/` — translated and verified
- [x] `/docs/domains/network/streams-and-framing/` — translated and verified
- [x] `/docs/domains/network/troubleshooting/` — translated and verified

### API reference

- [x] `/docs/reference/network/enums/addressfamily/` — translated and verified
- [x] `/docs/reference/network/enums/` — translated and verified
- [x] `/docs/reference/network/errors/address_in_use/` — translated and verified
- [x] `/docs/reference/network/errors/address_unavailable/` — translated and verified
- [x] `/docs/reference/network/errors/close_failed/` — translated and verified
- [x] `/docs/reference/network/errors/connection_aborted/` — translated and verified
- [x] `/docs/reference/network/errors/connection_refused/` — translated and verified
- [x] `/docs/reference/network/errors/connection_reset/` — translated and verified
- [x] `/docs/reference/network/errors/host_unreachable/` — translated and verified
- [x] `/docs/reference/network/errors/` — translated and verified
- [x] `/docs/reference/network/errors/invalid_address/` — translated and verified
- [x] `/docs/reference/network/errors/invalid_port/` — translated and verified
- [x] `/docs/reference/network/errors/io_failure/` — translated and verified
- [x] `/docs/reference/network/errors/network_unreachable/` — translated and verified
- [x] `/docs/reference/network/errors/operation_in_progress/` — translated and verified
- [x] `/docs/reference/network/errors/peer_closed/` — translated and verified
- [x] `/docs/reference/network/errors/permission_denied/` — translated and verified
- [x] `/docs/reference/network/errors/provider_in_use/` — translated and verified
- [x] `/docs/reference/network/errors/provider_stopped/` — translated and verified
- [x] `/docs/reference/network/errors/resource_exhausted/` — translated and verified
- [x] `/docs/reference/network/errors/timed_out/` — translated and verified
- [x] `/docs/reference/network/errors/transport_owned/` — translated and verified
- [x] `/docs/reference/network/errors/unsupported/` — translated and verified
- [x] `/docs/reference/network/errors/write_shutdown/` — translated and verified
- [x] `/docs/reference/network/functions/` — translated and verified
- [x] `/docs/reference/network/functions/run/` — translated and verified
- [x] `/docs/reference/network/` — translated and verified
- [x] `/docs/reference/network/types/address/` — translated and verified
- [x] `/docs/reference/network/types/endpoint/` — translated and verified
- [x] `/docs/reference/network/types/` — translated and verified
- [x] `/docs/reference/network/types/listenoptions/` — translated and verified
- [x] `/docs/reference/network/types/operation-awaiter/` — translated and verified- [x] `/docs/reference/network/types/operation/` — translated and verified- [x] `/docs/reference/network/types/operationoptions/` — translated and verified
- [x] `/docs/reference/network/types/provider/` — translated and verified- [x] `/docs/reference/network/types/tcpconnection/` — translated and verified- [x] `/docs/reference/network/types/tcplistener/` — translated and verified### Section gates

- [x] All public prose translated and reviewed.
- [x] Current fingerprints and no missing or outdated translations.
- [x] French navigation, links, search, metadata and representative layouts validated.
- [x] Build, reference, localization and diff checks pass.


## Phase 4: Concurrency Domain page review

Published inventory: 10 concept pages and 29 API reference pages, 39 routes. No independent Concurrency-specific specification, portability, or technical-status route appears in the current published inventory. Preserve all public declarations, code blocks and source links.

### Concept pages

- [x] `/docs/domains/concurrency/api-reference/` — translated and verified- [x] `/docs/domains/concurrency/cancellation-deadlines/` — translated and verified- [x] `/docs/domains/concurrency/capacity-and-shutdown/` — translated and verified- [x] `/docs/domains/concurrency/correctness-and-troubleshooting/` — translated and verified- [x] `/docs/domains/concurrency/execution-model/` — translated and verified- [x] `/docs/domains/concurrency/getting-started/` — translated and verified- [x] `/docs/domains/concurrency/` — translated and verified- [x] `/docs/domains/concurrency/ownership-and-synchronization/` — translated and verified- [x] `/docs/domains/concurrency/platform-support/` — translated and verified- [x] `/docs/domains/concurrency/results-and-notifications/` — translated and verified### API reference

- [x] `/docs/reference/concurrency/errors/capacity_exhausted/` — translated and verified- [x] `/docs/reference/concurrency/errors/completion_already_taken/` — translated and verified- [x] `/docs/reference/concurrency/errors/deadline_expired/` — translated and verified- [x] `/docs/reference/concurrency/errors/execution_unavailable/` — translated and verified- [x] `/docs/reference/concurrency/errors/` — translated and verified- [x] `/docs/reference/concurrency/errors/invalid_configuration/` — translated and verified- [x] `/docs/reference/concurrency/errors/invalid_notification_registration/` — translated and verified- [x] `/docs/reference/concurrency/errors/invalid_work_handle/` — translated and verified- [x] `/docs/reference/concurrency/errors/notification_already_registered/` — translated and verified- [x] `/docs/reference/concurrency/errors/notification_capacity_exhausted/` — translated and verified- [x] `/docs/reference/concurrency/errors/notification_exception/` — translated and verified- [x] `/docs/reference/concurrency/errors/notification_registration_failed/` — translated and verified- [x] `/docs/reference/concurrency/errors/resource_creation_failed/` — translated and verified- [x] `/docs/reference/concurrency/errors/resource_shutting_down/` — translated and verified- [x] `/docs/reference/concurrency/errors/shutdown_from_cancellation_callback/` — translated and verified- [x] `/docs/reference/concurrency/errors/shutdown_from_notification_callback/` — translated and verified- [x] `/docs/reference/concurrency/errors/shutdown_from_worker/` — translated and verified- [x] `/docs/reference/concurrency/errors/shutdown_reentrant/` — translated and verified- [x] `/docs/reference/concurrency/errors/worker_exception/` — translated and verified- [x] `/docs/reference/concurrency/errors/would_deadlock/` — translated and verified- [x] `/docs/reference/concurrency/` — translated and verified- [x] `/docs/reference/concurrency/types/executionresource-options/` — translated and verified- [x] `/docs/reference/concurrency/types/executionresource/` — translated and verified- [x] `/docs/reference/concurrency/types/` — translated and verified- [x] `/docs/reference/concurrency/types/notificationregistration/` — translated and verified- [x] `/docs/reference/concurrency/types/readysubscription/` — translated and verified- [x] `/docs/reference/concurrency/types/workcontext/` — translated and verified- [x] `/docs/reference/concurrency/types/workhandle/` — translated and verified- [x] `/docs/reference/concurrency/types/workoptions/` — translated and verified### Section gates

- [x] All public prose translated and reviewed.
- [x] Current fingerprints and no missing or outdated translations.
- [x] French navigation, links, search, metadata and representative layouts validated.
- [x] Build, reference, localization and diff checks pass.

## Phase 5: TLS Domain page review

Published inventory: 14 concept pages and 23 API reference pages, 37 routes. No separate TLS-specific specification, portability, or technical-status route appears in the published inventory.

### Concept pages

- [x] `/docs/domains/tls/api-reference/` — translated and verified
- [x] `/docs/domains/tls/cancellation-and-deadlines/` — translated and verified
- [x] `/docs/domains/tls/certificates-and-identity/` — translated and verified
- [x] `/docs/domains/tls/configuration-and-trust/` — translated and verified
- [x] `/docs/domains/tls/getting-started/` — translated and verified
- [x] `/docs/domains/tls/handshake-and-lifecycle/` — translated and verified
- [x] `/docs/domains/tls/` — translated and verified
- [x] `/docs/domains/tls/ownership-and-concurrency/` — translated and verified
- [x] `/docs/domains/tls/production-considerations/` — translated and verified
- [x] `/docs/domains/tls/provider-and-platform/` — translated and verified
- [x] `/docs/domains/tls/secure-streams/` — translated and verified
- [x] `/docs/domains/tls/security-model/` — translated and verified
- [x] `/docs/domains/tls/shutdown-and-truncation/` — translated and verified
- [x] `/docs/domains/tls/troubleshooting/` — translated and verified

### API reference

- [x] `/docs/reference/tls/enums/` — translated and verified- [x] `/docs/reference/tls/enums/peeridentitykind/` — translated and verified- [x] `/docs/reference/tls/enums/tlsversion/` — translated and verified- [x] `/docs/reference/tls/errors/authentication_failed/` — translated and verified- [x] `/docs/reference/tls/errors/backend_failure/` — translated and verified- [x] `/docs/reference/tls/errors/channel_closed/` — translated and verified- [x] `/docs/reference/tls/errors/` — translated and verified- [x] `/docs/reference/tls/errors/invalid_configuration/` — translated and verified- [x] `/docs/reference/tls/errors/operation_conflict/` — translated and verified- [x] `/docs/reference/tls/errors/peer_closed/` — translated and verified- [x] `/docs/reference/tls/errors/peer_identity_mismatch/` — translated and verified- [x] `/docs/reference/tls/errors/peer_truncated/` — translated and verified- [x] `/docs/reference/tls/errors/protocol_failure/` — translated and verified- [x] `/docs/reference/tls/errors/resource_limit/` — translated and verified- [x] `/docs/reference/tls/errors/transport_failure/` — translated and verified- [x] `/docs/reference/tls/` — translated and verified- [x] `/docs/reference/tls/types/` — translated and verified- [x] `/docs/reference/tls/types/peeridentity/` — translated and verified- [x] `/docs/reference/tls/types/tlschannel/` — translated and verified- [x] `/docs/reference/tls/types/tlsclientconfig/` — translated and verified- [x] `/docs/reference/tls/types/tlsclientoptions/` — translated and verified- [x] `/docs/reference/tls/types/tlsserverconfig/` — translated and verified- [x] `/docs/reference/tls/types/tlsserveroptions/` — translated and verified### Section gates

- [x] All public prose translated and reviewed.
- [x] Current fingerprints and no missing or outdated translations.
- [x] French navigation, links, search, metadata and representative layouts validated.
- [x] Build, reference, localization and diff checks pass.

## Phase 5: HTTP Domain page review

Published inventory: 18 concept pages and 27 API reference pages, 45 routes. No separate HTTP-specific specification, portability, or technical-status route appears in the published inventory.

### Concept pages

- [x] `/docs/domains/http/api-reference/` — translated and verified- [x] `/docs/domains/http/cancellation-and-deadlines/` — translated and verified- [x] `/docs/domains/http/errors-and-troubleshooting/` — translated and verified- [x] `/docs/domains/http/framing-and-limits/` — translated and verified- [x] `/docs/domains/http/getting-started/` — translated and verified- [x] `/docs/domains/http/https-and-security/` — translated and verified- [x] `/docs/domains/http/https-getting-started/` — translated and verified- [x] `/docs/domains/http/` — translated and verified- [x] `/docs/domains/http/interoperability-and-platform/` — translated and verified- [x] `/docs/domains/http/messages-and-headers/` — translated and verified- [x] `/docs/domains/http/ownership-and-concurrency/` — translated and verified- [x] `/docs/domains/http/persistence-and-streaming/` — translated and verified- [x] `/docs/domains/http/production-considerations/` — translated and verified- [x] `/docs/domains/http/protocol-model/` — translated and verified- [x] `/docs/domains/http/protocol-security/` — translated and verified- [x] `/docs/domains/http/sessions-and-execution/` — translated and verified- [x] `/docs/domains/http/shutdown-and-closure/` — translated and verified- [x] `/docs/domains/http/streaming-example/` — translated and verified### API reference

- [x] `/docs/reference/http/errors/` — translated and verified- [x] `/docs/reference/http/errors/invalid_message/` — translated and verified- [x] `/docs/reference/http/errors/invalid_session_state/` — translated and verified- [x] `/docs/reference/http/errors/invalid_transport_provider/` — translated and verified- [x] `/docs/reference/http/errors/message_too_large/` — translated and verified- [x] `/docs/reference/http/errors/unsupported_message/` — translated and verified- [x] `/docs/reference/http/functions/accept/` — translated and verified- [x] `/docs/reference/http/functions/accept_persistent/` — translated and verified- [x] `/docs/reference/http/functions/exchange/` — translated and verified- [x] `/docs/reference/http/functions/https_accept/` — translated and verified- [x] `/docs/reference/http/functions/https_exchange/` — translated and verified- [x] `/docs/reference/http/functions/https_handshake/` — translated and verified- [x] `/docs/reference/http/functions/https_handshake_persistent/` — translated and verified- [x] `/docs/reference/http/functions/` — translated and verified- [x] `/docs/reference/http/` — translated and verified- [x] `/docs/reference/http/types/exchangeoptions/` — translated and verified- [x] `/docs/reference/http/types/headerfield/` — translated and verified- [x] `/docs/reference/http/types/httpsserversession/` — translated and verified- [x] `/docs/reference/http/types/` — translated and verified- [x] `/docs/reference/http/types/limits/` — translated and verified- [x] `/docs/reference/http/types/persistentserversession/` — translated and verified- [x] `/docs/reference/http/types/request/` — translated and verified- [x] `/docs/reference/http/types/response/` — translated and verified- [x] `/docs/reference/http/types/serveroptions/` — translated and verified- [x] `/docs/reference/http/types/serversession/` — translated and verified- [x] `/docs/reference/http/types/streambodychunk/` — translated and verified- [x] `/docs/reference/http/types/streamrequesthead/` — translated and verified### Section gates

- [x] All public prose translated and reviewed.
- [x] Current fingerprints and no missing or outdated translations.
- [x] French navigation, links, search, metadata and representative layouts validated.
- [x] Build, reference, localization and diff checks pass.

## Phase 6: Toolchain and diagnostics page review

Published scope: 29 Toolchain pages (6 general, 16 commands, 7 manifests), 41 diagnostics pages, and one specification landing page already complete from Standard. Each existing route is listed below.


### Toolchain overview, build, dependencies, Registry, plugins and distributions

- [x] `/docs/toolchain/build-system/` — translated and verified
- [x] `/docs/toolchain/dependencies/` — translated and verified
- [x] `/docs/toolchain/distributions/` — translated and verified
- [x] `/docs/toolchain/` — translated and verified
- [x] `/docs/toolchain/plugins/` — translated and verified
- [x] `/docs/toolchain/registry/` — translated and verified

### Commands

- [x] `/docs/toolchain/commands/add/` — translated and verified
- [x] `/docs/toolchain/commands/build/` — translated and verified
- [x] `/docs/toolchain/commands/dev/` — translated and verified
- [x] `/docs/toolchain/commands/fmt/` — translated and verified
- [x] `/docs/toolchain/commands/global/` — translated and verified
- [x] `/docs/toolchain/commands/` — translated and verified
- [x] `/docs/toolchain/commands/init/` — translated and verified
- [x] `/docs/toolchain/commands/install/` — translated and verified
- [x] `/docs/toolchain/commands/new/` — translated and verified
- [x] `/docs/toolchain/commands/plugin/` — translated and verified
- [x] `/docs/toolchain/commands/publish/` — translated and verified
- [x] `/docs/toolchain/commands/remove/` — translated and verified
- [x] `/docs/toolchain/commands/run/` — translated and verified
- [x] `/docs/toolchain/commands/test/` — translated and verified
- [x] `/docs/toolchain/commands/update/` — translated and verified
- [x] `/docs/toolchain/commands/upgrade/` — translated and verified

### Manifests

- [x] `/docs/toolchain/manifests/` — translated and verified
- [x] `/docs/toolchain/manifests/publishing-toml/` — translated and verified
- [x] `/docs/toolchain/manifests/registries-toml/` — translated and verified
- [x] `/docs/toolchain/manifests/vix-lock/` — translated and verified
- [x] `/docs/toolchain/manifests/vix-package-toml/` — translated and verified
- [x] `/docs/toolchain/manifests/vix-plugin-toml/` — translated and verified
- [x] `/docs/toolchain/manifests/vix-toml/` — translated and verified

### Diagnostics

- [x] `/docs/diagnostics/A0000/` — translated and verified
- [x] `/docs/diagnostics/B0000/` — translated and verified
- [x] `/docs/diagnostics/B1001/` — translated and verified
- [x] `/docs/diagnostics/C0000/` — translated and verified
- [x] `/docs/diagnostics/C1001/` — translated and verified
- [x] `/docs/diagnostics/C1002/` — translated and verified
- [x] `/docs/diagnostics/C2001/` — translated and verified
- [x] `/docs/diagnostics/C2002/` — translated and verified
- [x] `/docs/diagnostics/C3001/` — translated and verified
- [x] `/docs/diagnostics/C4001/` — translated and verified
- [x] `/docs/diagnostics/C4002/` — translated and verified
- [x] `/docs/diagnostics/C4003/` — translated and verified
- [x] `/docs/diagnostics/C4004/` — translated and verified
- [x] `/docs/diagnostics/C5001/` — translated and verified
- [x] `/docs/diagnostics/G0000/` — translated and verified
- [x] `/docs/diagnostics/G1001/` — translated and verified
- [x] `/docs/diagnostics/L0000/` — translated and verified
- [x] `/docs/diagnostics/L1001/` — translated and verified
- [x] `/docs/diagnostics/L2001/` — translated and verified
- [x] `/docs/diagnostics/M0000/` — translated and verified
- [x] `/docs/diagnostics/M1001/` — translated and verified
- [x] `/docs/diagnostics/M1002/` — translated and verified
- [x] `/docs/diagnostics/P0000/` — translated and verified
- [x] `/docs/diagnostics/P1001/` — translated and verified
- [x] `/docs/diagnostics/P1002/` — translated and verified
- [x] `/docs/diagnostics/R0000/` — translated and verified
- [x] `/docs/diagnostics/R1001/` — translated and verified
- [x] `/docs/diagnostics/R1002/` — translated and verified
- [x] `/docs/diagnostics/R1004/` — translated and verified
- [x] `/docs/diagnostics/R2001/` — translated and verified
- [x] `/docs/diagnostics/R2002/` — translated and verified
- [x] `/docs/diagnostics/R3001/` — translated and verified
- [x] `/docs/diagnostics/R3002/` — translated and verified
- [x] `/docs/diagnostics/R3003/` — translated and verified
- [x] `/docs/diagnostics/R4001/` — translated and verified
- [x] `/docs/diagnostics/R4002/` — translated and verified
- [x] `/docs/diagnostics/T0000/` — translated and verified
- [x] `/docs/diagnostics/T1001/` — translated and verified
- [x] `/docs/diagnostics/classification/` — translated and verified
- [x] `/docs/diagnostics/` — translated and verified
- [x] `/docs/diagnostics/presentation/` — translated and verified

### Published specifications

- [x] `/docs/specifications/` — previously translated and verified

### Section gates

- [x] Toolchain prose and all command pages translated and reviewed
- [x] All manifest, dependency, Registry, plugin and distribution pages translated and reviewed
- [x] Every published diagnostic page translated and reviewed
- [x] Every remaining published specification translated and reviewed
- [x] Current fingerprints; zero missing or outdated translations in this scope
- [x] French navigation, links, search, metadata and representative layouts validated
- [x] Build, coverage, localization and diff checks pass

## Phase 7: Final website localization

The route inventory below records all 171 missing pages at the start of this phase. Generated releases are localized through shared data and templates; the route entries still require verification.

### News and community

- [x] `/community/guidelines/` — translated and verified
- [x] `/community/` — translated and verified
- [x] `/news/` — translated and verified
- [x] `/news/vix-3-0-1/` — translated and verified
- [x] `/news/vix-3-0-2/` — translated and verified

### Installation and platforms

- [x] `/docs/installation/` — translated and verified
- [x] `/docs/installation/migration/` — translated and verified
- [x] `/docs/installation/verification/` — translated and verified
- [x] `/docs/platforms/` — translated and verified

### Projects and policies

- [x] `/docs/project/compatibility/` — translated and verified
- [x] `/docs/project/` — translated and verified
- [x] `/docs/project/maintenance/` — translated and verified
- [x] `/docs/project/versioning/` — translated and verified

### Remaining website pages

- [x] `/docs/reference/coverage/` — translated and verified
- [x] `/docs/reference/` — translated and verified
- [x] `/docs/statuses/` — translated and verified
- [x] `/releases/schedule/` — translated and verified

### Downloads

- [x] `/downloads/archive/` — translated and verified
- [x] `/downloads/` — translated and verified

### Engineering

- [x] `/engineering/benchmarks/` — translated and verified
- [x] `/engineering/decisions/build-state/` — translated and verified
- [x] `/engineering/decisions/cli-language/` — translated and verified
- [x] `/engineering/decisions/distribution/` — translated and verified
- [x] `/engineering/decisions/` — translated and verified
- [x] `/engineering/evolution/` — translated and verified
- [x] `/engineering/evolution/native-build-engine/` — translated and verified
- [x] `/engineering/evolution/proposals/` — translated and verified
- [x] `/engineering/evolution/vep-process/` — translated and verified
- [x] `/engineering/` — translated and verified
- [x] `/engineering/papers/` — translated and verified
- [x] `/engineering/proposals/` — translated and verified
- [x] `/engineering/qualification/` — translated and verified
- [x] `/engineering/qualification/tls-http/` — translated and verified
- [x] `/engineering/reports/` — translated and verified
- [x] `/engineering/reports/vix-3-0-0-qualification/` — translated and verified
- [x] `/engineering/research/args/` — translated and verified
- [x] `/engineering/research/development-latency/` — translated and verified
- [x] `/engineering/research/diagnostics/` — translated and verified
- [x] `/engineering/research/` — translated and verified
- [x] `/engineering/research/input/` — translated and verified
- [x] `/engineering/research/print/` — translated and verified
- [x] `/engineering/research/registry-identity-and-trust/` — translated and verified
- [x] `/engineering/research/standard-model/` — translated and verified

### Learn

- [x] `/learn/first-program/` — translated and verified
- [x] `/learn/first-project/` — translated and verified
- [x] `/learn/` — translated and verified

### Generated release history

- [x] `/releases/` — translated and verified
- [x] `/releases/v1.15.0/` — translated and verified
- [x] `/releases/v1.15.1/` — translated and verified
- [x] `/releases/v1.16.0/` — translated and verified
- [x] `/releases/v1.16.1/` — translated and verified
- [x] `/releases/v1.17.0/` — translated and verified
- [x] `/releases/v1.17.1/` — translated and verified
- [x] `/releases/v1.17.2/` — translated and verified
- [x] `/releases/v1.17.3/` — translated and verified
- [x] `/releases/v1.17.4/` — translated and verified
- [x] `/releases/v1.17.5/` — translated and verified
- [x] `/releases/v1.17.6/` — translated and verified
- [x] `/releases/v1.17.7/` — translated and verified
- [x] `/releases/v1.18.0/` — translated and verified
- [x] `/releases/v1.18.1/` — translated and verified
- [x] `/releases/v1.18.2/` — translated and verified
- [x] `/releases/v1.19.0/` — translated and verified
- [x] `/releases/v1.19.1/` — translated and verified
- [x] `/releases/v1.19.2/` — translated and verified
- [x] `/releases/v1.20.0/` — translated and verified
- [x] `/releases/v1.20.1/` — translated and verified
- [x] `/releases/v1.21.0/` — translated and verified
- [x] `/releases/v1.21.1/` — translated and verified
- [x] `/releases/v1.22.0/` — translated and verified
- [x] `/releases/v1.22.1/` — translated and verified
- [x] `/releases/v1.22.14/` — translated and verified
- [x] `/releases/v1.22.3/` — translated and verified
- [x] `/releases/v1.22.4/` — translated and verified
- [x] `/releases/v1.22.5/` — translated and verified
- [x] `/releases/v1.23.1/` — translated and verified
- [x] `/releases/v1.23.2/` — translated and verified
- [x] `/releases/v1.24.0/` — translated and verified
- [x] `/releases/v1.24.1/` — translated and verified
- [x] `/releases/v1.25.0/` — translated and verified
- [x] `/releases/v1.25.1/` — translated and verified
- [x] `/releases/v1.25.2/` — translated and verified
- [x] `/releases/v1.25.3/` — translated and verified
- [x] `/releases/v1.26.0/` — translated and verified
- [x] `/releases/v1.26.1/` — translated and verified
- [x] `/releases/v1.26.2/` — translated and verified
- [x] `/releases/v1.26.3/` — translated and verified
- [x] `/releases/v1.27.0/` — translated and verified
- [x] `/releases/v1.28.0/` — translated and verified
- [x] `/releases/v1.29.0/` — translated and verified
- [x] `/releases/v1.30.0/` — translated and verified
- [x] `/releases/v1.31.0/` — translated and verified
- [x] `/releases/v1.32.0/` — translated and verified
- [x] `/releases/v1.33.0/` — translated and verified
- [x] `/releases/v1.34.0/` — translated and verified
- [x] `/releases/v1.34.42/` — translated and verified
- [x] `/releases/v1.34.44/` — translated and verified
- [x] `/releases/v1.34.49/` — translated and verified
- [x] `/releases/v1.35.2/` — translated and verified
- [x] `/releases/v1.35.3/` — translated and verified
- [x] `/releases/v1.36.0/` — translated and verified
- [x] `/releases/v1.36.1/` — translated and verified
- [x] `/releases/v1.36.2/` — translated and verified
- [x] `/releases/v1.36.3/` — translated and verified
- [x] `/releases/v1.37.0/` — translated and verified
- [x] `/releases/v1.38.0/` — translated and verified
- [x] `/releases/v1.39.0/` — translated and verified
- [x] `/releases/v1.40.0/` — translated and verified
- [x] `/releases/v1.41.0/` — translated and verified
- [x] `/releases/v1.42.0/` — translated and verified
- [x] `/releases/v1.43.0/` — translated and verified
- [x] `/releases/v1.44.0/` — translated and verified
- [x] `/releases/v1.45.0/` — translated and verified
- [x] `/releases/v1.46.0/` — translated and verified
- [x] `/releases/v1.47.0/` — translated and verified
- [x] `/releases/v1.47.1/` — translated and verified
- [x] `/releases/v2.0.0/` — translated and verified
- [x] `/releases/v2.1.0/` — translated and verified
- [x] `/releases/v2.1.1/` — translated and verified
- [x] `/releases/v2.1.10/` — translated and verified
- [x] `/releases/v2.1.11/` — translated and verified
- [x] `/releases/v2.1.13/` — translated and verified
- [x] `/releases/v2.1.14/` — translated and verified
- [x] `/releases/v2.1.15/` — translated and verified
- [x] `/releases/v2.1.16/` — translated and verified
- [x] `/releases/v2.1.17/` — translated and verified
- [x] `/releases/v2.1.18/` — translated and verified
- [x] `/releases/v2.1.19/` — translated and verified
- [x] `/releases/v2.1.2/` — translated and verified
- [x] `/releases/v2.1.3/` — translated and verified
- [x] `/releases/v2.1.4/` — translated and verified
- [x] `/releases/v2.1.5/` — translated and verified
- [x] `/releases/v2.1.6/` — translated and verified
- [x] `/releases/v2.1.7/` — translated and verified
- [x] `/releases/v2.1.8/` — translated and verified
- [x] `/releases/v2.1.9/` — translated and verified
- [x] `/releases/v2.2.0/` — translated and verified
- [x] `/releases/v2.3.0/` — translated and verified
- [x] `/releases/v2.3.1/` — translated and verified
- [x] `/releases/v2.4.4/` — translated and verified
- [x] `/releases/v2.5.0/` — translated and verified
- [x] `/releases/v2.5.1/` — translated and verified
- [x] `/releases/v2.5.2/` — translated and verified
- [x] `/releases/v2.5.3/` — translated and verified
- [x] `/releases/v2.5.4/` — translated and verified
- [x] `/releases/v2.5.5/` — translated and verified
- [x] `/releases/v2.5.6/` — translated and verified
- [x] `/releases/v2.6.0/` — translated and verified
- [x] `/releases/v2.6.1/` — translated and verified
- [x] `/releases/v2.6.2/` — translated and verified
- [x] `/releases/v2.6.3/` — translated and verified
- [x] `/releases/v2.7.0/` — translated and verified
- [x] `/releases/v2.7.1/` — translated and verified
- [x] `/releases/v2.7.2/` — translated and verified
- [x] `/releases/v2.7.3/` — translated and verified
- [x] `/releases/v2.7.4/` — translated and verified
- [x] `/releases/v2.7.5/` — translated and verified
- [x] `/releases/v2.7.6/` — translated and verified
- [x] `/releases/v2.7.7/` — translated and verified
- [x] `/releases/v2.7.8/` — translated and verified
- [x] `/releases/v2.8.0/` — translated and verified
- [x] `/releases/v2.8.1/` — translated and verified
- [x] `/releases/v2.8.2/` — translated and verified
- [x] `/releases/v2.8.3/` — translated and verified
- [x] `/releases/v2.8.4/` — translated and verified
- [x] `/releases/v2.8.5/` — translated and verified
- [x] `/releases/v2.8.6/` — translated and verified
- [x] `/releases/v2.9.0/` — translated and verified
- [x] `/releases/v3.0.0/` — translated and verified
- [x] `/releases/v3.0.1/` — translated and verified
- [x] `/releases/v3.0.2/` — translated and verified

### Global completion gates

Final-phase batch, 2026-12-20: 13 existing platform, installation, project, downloads and Learn translations were discovered and structurally checked. Added 24 new French Markdown routes for reference indexes, technical status, Community, News, release planning and Engineering. The build and structural i18n check pass at 540 French routes; page-level acceptance and generated-content localization remain open. The inventory contains the exact continuation state.

Second final-phase batch: the remaining nine Engineering articles now have French Markdown and pass build-time structure checks. French routes: 549 of 674. Remaining: release-history index plus 124 generated version pages. Engineering dynamic publication lists and other generated insertions still require French rendering and final review.

- [x] All 674 English routes have current French equivalents.
- [x] Shared interface and generated content are localized.
- [x] Search, sitemap, feeds, language switching and metadata pass.
- [x] Browser layouts, clipboard and Analytics guard pass; production event collection remains unverified.
- [x] `npm run build`, `npm run check`, `npm run check:i18n`, and `git diff --check` pass.
