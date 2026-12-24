# Phase 3 internal report — Domains and Files

This is an internal working report, not a public documentation page.

## Reference version and scope

- Published release: Vix 3.0.2, annotated tag `v3.0.2`, peeled commit `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`.
- The annotated tag object `bcb5c5c453a1241ae8b1f558b215b81fe643ca05` is not a public GitHub commit URL. Files source and public headers at the peeled commit are identical to the 3.0.1 Files source used by the previous reference. The v3.0.2 CLI and SDK were used for example execution.
- Vix source files were read but not edited. The user's local `public/assets/site.css` modification was preserved.

## Public Files inventory and reference model

Seven public headers: `Files.hpp`, `Path.hpp`, `File.hpp`, `Options.hpp`, `Errors.hpp`, `FileInfo.hpp`, `DirectoryIterator.hpp`. Headers under `vix/files/detail/` are internal.

The pinned inventory accounts for 166 public identities: 15 free functions, 11 types, 33 methods, 18 factories, 11 constructors, 3 destructors, 13 operators, 7 enumerations with 26 enumerators, and 29 error identities. The 145 Files reference pages in each language include index pages and individual pages for functions, types, operations and errors. Their existing routes, declarations, qualifiers, source line anchors and historical version tables were preserved. The 29 error identities retain individual permanent pages.

The shared build-time `reference-model.mjs` formats Files symbol pages with a consistent header, short description, exact declaration, parameters, return value, behavior and applicable existing sections. It centralizes EN/FR labels in the site's i18n strings and preserves legacy `#return` and `#related-documentation` anchors. It is reusable by other references without rewriting them during this phase.

## Documentation architecture

- The Domains portal now defines the Domain model, six available capabilities, direct SDK dependencies and HTTP/HTTPS separation, with guide and API links.
- The Files portal explains the synchronous scope, resource and error model, Standard dependency, SDK selection and links to the 20 existing conceptual chapters.
- The Files introduction uses a complete file creation/read/print example and a native `vix.toml` project. It shows the first successful run, the exclusive-creation failure on a second run, and the created file contents. Legacy introduction anchors remain available.
- The 20 EN/FR Files guides remain the conceptual layer for paths, ownership, opening, reading, writing, incremental I/O, positioning, metadata, directories, copy, rename, removal, errors, security, concurrency, resources, platform support and limits. Audit-style prose and obsolete development-CLI qualification paragraphs were removed where they obscured current use. Technical restrictions and 3.0.0/3.0.1 correction history remain.
- The reference generator and inventory now use the peeled published commit. The source-link checker rejects Git tag objects used as commit IDs when local Git objects are available and also checks tree paths and line anchors. The same broken annotated-tag URLs in Standard reference pages were corrected as link maintenance only; Standard editorial content was not refactored.
- No approved normative Files specification was found in the published specification index. The guides link to that index without presenting an implementation observation as a new approved guarantee.

## Validation

- 29 standalone Files programs compiled and ran with installed stable `vix 3.0.2` on Linux x86-64; all matched their recorded stdout. Stable execution evidence is in `content/validation/files-examples.json`. The previous direct-compiler evidence remains attributed to its original revision.
- New introduction program: direct source run returned 0 and printed `Hello from Vix!`; a second run returned 2, the CLI reported `program exited with status 2`, and the 15-byte file remained unchanged. It also compiled with GCC 13.3.0, C++20 and the installed 3.0.2 SDK. A native project with `[targets.sdk] private = ["Files"]` built and ran successfully.
- Full site build: 1,414 pages, including 20 Files conceptual pages per language.
- `npm run check`: passed, including internal links, anchors, search, sitemap, source links, redirects, reference coverage and current release checks. Files: 166 identities and 145 reference pages in search and sitemap.
- `npm run check:i18n`: passed after reviewing current route fingerprints; 707 EN and 707 FR pages, zero missing and zero outdated. Three previously stale installation fingerprints were reviewed for heading, code and internal-link parity, with their content left unchanged.
- `python3 scripts/generate-files-reference.py --check-descriptions`: passed.
- `git diff --check`: passed.
- Styled desktop Files introduction and mobile French Files function reference were inspected in headless Chrome through a temporary localhost server. The server was stopped after inspection.
- Public GitHub responses: the old tag-object source URL returned 404; representative corrected Files header, Files provider, Files tree and Standard header URLs returned 200. The local link checker verified 172 unique Vix/CLI paths against available Git objects; two historical CLI revisions were absent locally and therefore received structural checks only. Individual live HTTP checks were not performed for every source link.

## Technical boundaries and open questions

- Files is synchronous. It does not provide general cancellation, deadlines, transactions, containment, portable locking, rollback or crash durability. Success and partial-failure behavior depend on each operation's contract and native provider.
- Windows nested reparse behavior, extreme timestamp conversion, exhaustive concurrent namespace races and physical Android/WASI runtime behavior have not been established by this Linux example run. These require separate provider qualification, not additional guarantees in the user guides.
- The POSIX/Windows error translation is not identical for every native failure. An application should classify by `ErrorIdentity` with an operation-specific fallback.
- No platform-independent complexity, bounded allocation or complete durability contract should be inferred from the current implementation.
- A future approved normative Files specification could clarify the cross-platform contracts. That decision belongs to specification and engineering work.

No commit, push or deployment was performed for Phase 3.
