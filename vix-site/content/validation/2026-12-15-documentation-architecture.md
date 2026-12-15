# Documentation architecture migration report

Date: 2026-12-15. This report describes a website source migration. It does not establish additional Vix implementation or platform validation.

## Source inventory and initial state

The website initially selected most public technical documentation from `content/pages/docs/`, but selected Files chapters and the Files API reference from `src/content/docs/` through special rules in `scripts/build.mjs`. Three public learning pages came from `content/pages/learn/`. Other `src/content/docs/` files were unpublished, with no general publication manifest. Thirty-six JSON files under `src/generated/docs-content/` were not read by the website build or any discovered validation, deployment or extraction script.

The pre-migration inventory contains 331 artifacts: 91 legacy documentation Markdown files, 201 Markdown files already in `src/content/docs/`, three public learning files and 36 generated JSON files. Of the 91 legacy documentation files, 90 were published and one was the obsolete Files overview. Of the 201 existing canonical-tree files, 20 Files chapters and 145 Files reference pages were published; the other 36 were drafts. The complete per-file source path, proposed path, route, status, classification, action and SHA-256 is in `documentation-migration-inventory.json`.

The current workspace contained uncommitted website work before migration, including the completed Files documentation and unpublished Standard and other domain drafts. Those files were preserved. The Vix implementation checkout was read only. No changes were made to release artifacts, release metadata, installation scripts or deployment configuration.

Baseline commands from `vix-site/`:

```bash
npm run build
npm run check
```

Both exited 0. The build produced 270 public pages, 258 search entries and 270 sitemap entries. The baseline included 20 Files chapters, 145 Files reference pages, 29 Toolchain pages, 41 Diagnostics pages, six published Standard pages and three `/learn/` pages. `documentation-route-baseline.json` records every route and every rendered page's SHA-256. The initial inventory script represented the root route as `/./`; that serialization was corrected to `/` before the final comparison, matching the actual public root URL.

## Final source architecture and publication

`src/content/docs/` is the only source tree for technical documentation and public learning pages. All 90 previously published legacy documentation files and all three public learning files were moved byte-for-byte into it. The 20 completed Files chapters and 145 reference pages remain at their original canonical source paths. The unused legacy Files overview was moved to `content/archive/legacy-files-overview.md`; it cannot replace the completed overview. The 36 unpublished authored files were moved to `src/content/docs/_drafts/`, including six Standard drafts and eight reference drafts. All 36 unused generated JSON files were preserved byte-for-byte under `content/archive/generated-docs-content/`. The empty `content/pages/docs/`, `content/pages/learn/` and `src/generated/docs-content/` trees were removed. The 12 general website Markdown pages remain under `content/pages/`.

`content/docs-publication.json` is the sole publication manifest. It lists 113 published conceptual and learning sources explicitly and registers the completed `reference/files/` tree with its existing API inventory. That tree contributes 145 public reference pages without a second per-symbol publication list. The reserved `_drafts/` tree is never published. The builder rejects malformed manifest data, missing or empty published files, unclassified non-draft files, sections lacking a published `index.md`, duplicate normalized routes and reference identities without a public page. Source paths resolve deterministically to `/docs/`, except `src/content/docs/learn/`, which retains `/learn/` routes. Publication state is separate from sidebar visibility.

The builder now walks one common documentation root. It no longer has Files-specific source selection, legacy precedence or replacement rules. Files chapter order and Files-specific semantic symbol context remain as navigation and reference metadata. Registered reference inventories provide qualified symbols and signature type links; future completed references can use the same publication registration. Recursive sidebar rendering, search, sitemap, previous/next links and the Files reference navigation remain in place.

## Conflict resolution

Nine route candidates overlapped in the original source trees. Decisions were based on publication state and the completed Files audit, not file modification time.

| Route or candidate | Resolution |
| --- | --- |
| `/docs/domains/` | Retained the published legacy overview; moved the alternative authored overview to `_drafts/domains/index.md`. |
| `/docs/domains/process/` | Retained the published legacy page; moved the unfinished alternative to `_drafts/domains/process/replacement-overview.md`. |
| `/docs/domains/network/` | Retained the published legacy page; moved the unfinished alternative to `_drafts/domains/network/replacement-overview.md`. |
| `/docs/domains/concurrency/` | Retained the published legacy page; moved the unfinished alternative to `_drafts/domains/concurrency/replacement-overview.md`. |
| `/docs/domains/files/` | Retained the audited, completed Files overview; archived the legacy overview. |
| `/docs/reference/` | Retained the published legacy overview; moved the alternative authored overview to `_drafts/reference/index.md`. |
| `/docs/reference/files/` | Retained the completed individual Files reference; moved the older alternative `files.md` to `_drafts/reference/files/alternative-overview.md`. |
| `/docs/reference/standard/` | Neither candidate was public in the baseline. Both remain drafts, with the alternative `standard.md` at `_drafts/reference/standard/alternative-overview.md` and the other at `_drafts/reference/standard/index.md`. |
| `/docs/standard/` | Retained the published Standard overview; moved the unfinished replacement and related Standard work into `_drafts/standard/`. |

No draft was published to resolve a conflict. No technical content was shortened or rewritten as part of these moves. The archived generated JSON is historical output from an unconsumed rendering experiment, not a second documentation source or a required build input.

## Generator, validation and contributor changes

`scripts/build.mjs` now reads `content/docs-publication.json`, maps canonical Markdown paths to routes, validates publication and registers symbol inventories generically. It retains the established Files navigation order and contextual symbol mappings. `scripts/check-toolchain-coverage.mjs` now reads the migrated canonical Toolchain and Diagnostics pages. `scripts/check-docs-publication.mjs` independently checks the published source set against search, sitemap and generated routes, and rejects draft exposure. The existing Files coverage and signature-link checker remains active. `npm run check` includes the new publication check. The README describes source locations, drafts, reference registration, routing, navigation, generated metadata and local validation.

The migration-only command `node scripts/check-docs-migration.mjs` compares all routes, search entries, sitemap entries, 270 rendered HTML hashes and 331 source-artifact hashes with the frozen baseline. It is intentionally separate from the ongoing `npm run check` command because future deliberate documentation edits should not be judged against this historical byte-for-byte snapshot.

Controlled negative build probes were run with temporary manifest entries and source files, then removed. The builder returned nonzero and reported the expected error for each of: missing published source, duplicate `/docs/installation/` route, empty published page, unclassified source and invalid publication metadata. These probes ran before the final successful build and did not alter `dist/`.

## Post-migration results

From `vix-site/`:

```bash
npm run build
npm run check
node scripts/check-docs-migration.mjs
git diff --check
```

The build exited 0 with 270 pages and 20 Files chapters. The check exited 0: internal links and assets resolved; download metadata, Toolchain and Diagnostics coverage, and Files reference coverage passed; 166 Files public identities and 145 Files reference pages remained accounted for; the publication check found 258 canonical documentation pages, 258 search routes and no drafts. The historical migration check exited 0: 270 public routes, 258 search entries, 270 sitemap entries, all 331 source artifacts and all 270 rendered HTML pages were preserved byte-for-byte. There were no added or removed public routes, search routes or sitemap routes, and no rendered HTML hash changed. `git diff --check` found no whitespace errors.

The unchanged HTML hashes cover the complete Toolchain and Diagnostics pages, published Standard pages, Files chapters and reference, navigation, general website pages and generated source links. The Files API inventory and example validation record still identify source commit `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`; the example record still identifies installed CLI `vix 3.0.0-dev.127227c` as a different revision. No Vix examples or implementation contracts were revalidated for this architecture task, and no additional platform qualification is claimed.

## Remaining limits

The unpublished Standard, domain, portability, internals, projects, learning and reference drafts require their own technical review before publication. Their contents were preserved but not promoted. Files-specific contextual mappings and its chapter sequence remain in the navigation metadata; they are not source-discovery exceptions. Future references may need additional domain-specific symbol context when they introduce ambiguous unqualified names. The baseline comparison command is historical and should not be added to the regular check gate after intentional content changes.

No commit, push or deployment was performed.
