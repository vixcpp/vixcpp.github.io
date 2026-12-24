# Downloads and Releases editorial refactor — 2026-12-24

Internal validation record. This file is not a public site page.

## Scope and architecture

- The site remains generated from `content/releases.json`, verified Vix 3 release trust data, `content/release-details.json`, and corresponding French translation data. No release artifact, manifest, signature, tag, or Vix source file was changed.
- Downloads now has one compact stable-release introduction, one host-distribution table, an active-series table, a short recent-release list, and links to the dedicated installation, compatibility, verification, source, and archive pages. The browser recommendation enhances the static table; it does not remove manual links.
- The release index shows the latest stable release, eight recent releases, and generated links to Vix 3, Vix 2 and Vix 1 archives. Generation pages are derived from the catalogue, group all versions by minor series, and keep all version rows visible without JavaScript. Long generations gain a progressive search field.
- Every individual release route remains permanent. Vix 3.0.0, 3.0.1 and 3.0.2 use concise, translated, structured notes; future release categories are data driven. Inline technical code and approved documentation links are rendered through an escaped, restricted formatter.
- Version pages show the exact verified host artifacts in a five-column table. Source archives remain distinct from signed distributions. Manifest, signature, SHA-256 sums and verification guide remain available. Source/CLI/Engine revisions and signed sequence are retained in a collapsed technical section.
- The historical Vix 3.0.0 Linux publication and replacement are distinguished by signed sequence 193, the `-r2` archive and a link to the archived publication record.

## Validation

- `npm run build`: 1,436 generated pages, including 718 English and 718 French pages.
- `npm run check`: passed. This includes internal links and anchors, signed release metadata, release routes, source links, status records, documentation publication, search, sitemap, canonical and alternate links.
- `npm run check:i18n`: passed strictly; 0 missing and 0 outdated translations.
- `git diff --check`: passed.
- Release tests cover 124 individual EN/FR release pages, three generation pages per language, semantic version ordering, prerelease and future-generation fallbacks, exact Vix 3 host URLs, historical signing separation, safe inline formatting, and documentation links.
- Browser screenshots were inspected for the English release index and Vix 2 generation page on desktop, the French release index and Vix 3.0.1 page on mobile, and the Vix 3.0.2 page in dark and light themes. A browser interaction selected `2.8.4` from the 52-version Vix 2 archive and showed only its row and minor series. Tables scroll horizontally on narrow screens and state this to readers. The static HTML retains the primary table and download selection link without JavaScript; a separate browser session with JavaScript disabled was not completed.
- Live GitHub checks earlier in this work compared Vix 3.0.0–3.0.2 and Vix 2.9.0 metadata with the catalogue; confirmed all 15 current host archive URLs, the three checksums and source tags; and matched each Vix 3 signed manifest and signature to its recorded data. The archived Vix 3.0.0 publication record was reachable. The complete set of older Vix 1/2 external asset URLs was not individually fetched.

## Limits and observations

- Two old CLI revisions referenced by pinned source links are unavailable in the local checkout; the source-link check reports this explicitly. It passed for the locally available commits.
- The local Vix checkout's `v3.0.0` tag points to the initial revision, while the current remote annotated release tag points to the replacement publication. The site uses the verified published release metadata and preserves the historical distinction.
- No release notes or maintenance dates are synthesized for future releases. A release without authored notes receives its metadata page and official GitHub link.
- The original user edit to `public/assets/site.css` and three pre-existing untracked phase reports were preserved.
- No commit, push or deployment was performed.
