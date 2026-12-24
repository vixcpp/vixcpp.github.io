# Standard and Domains navigation review — 2026-12-24

## Architecture and scope

The seven Standard concept families and six Domains each have one canonical teaching document per language. The Standard and Domains overviews remain separate. The 47 Standard and 90 Domain chapters remain modular Markdown sources and are assembled during the static build. Teaching content, code fences and terminal transcripts remain present.

The six Domain `api-reference` gateways and every `/docs/reference/` source page retain their individual routes and structure. No Vix core source, published release data, specification, Toolchain guide or API reference source was changed. Completion and TLS editorial reviews remain open; this architecture migration does not qualify their content.

`content/standard-route-migration.json` maps 47 former Standard routes; `content/domain-route-migration.json` maps 90 former Domain routes. Both maps record modular source files and previous fragments. The sidebar uses native fragment links, follows the visible chapter without adding browser history entries, opens the relevant category and preserves the selected fragment on language change. Important headings have discreet permalinks. Search entries include chapter and subsection anchors. Each teaching page has one H1, explicit matching English and French chapter IDs, and no duplicate IDs.

## Compatibility

All 137 former chapter URLs have bilingual static fallback pages, canonical targets and old fragment mappings. Vercel has 52 permanent HTTP redirect rules for these routes with and without trailing slashes. The legacy routes are absent from the canonical sitemap and search index. Existing API reference routes remain canonical and unchanged.

An HTTP server does not receive the fragment of a requested URL. The Vercel destination therefore carries the chapter slug in a query parameter; the destination page maps an inherited old fragment to its new ID and replaces the visible URL with the canonical fragment. Direct new anchors work without JavaScript. On a static host the generated fallback page reaches the correct chapter without JavaScript; mapping an old subheading fragment after an HTTP redirect requires the small client script.

The version-history placement data and release coverage retain their published historical routes. Their validators resolve migrated teaching routes to the canonical Domain documents. The generated history blocks remain in the modular chapter sources and in the assembled pages.

## Content and reference checks

- All fenced code blocks in the 47 Standard chapters match their original sources in both languages. The 46 previously validated complete Standard examples retain their source hashes and terminal transcripts.
- All fenced code blocks in the 90 Domain chapters match their original sources in both languages.
- The existing API reference source files have no Git diff. Their symbol inventories and individual URLs are checked by the site suite.
- One Concurrency example evidence record had included prose between two fenced blocks in its previous hash. Its checker now captures only an immediately adjacent C++ program and terminal transcript. The program source itself is unchanged. It was compiled and executed with the installed Vix 3.0.2 CLI on Linux x86-64 and printed `total: 10` with exit code 0.

## Local measurements

The baseline was built from the starting Git revision in a separate temporary directory. The migrated site was built in the isolated worktree. Both used the same Linux x86-64 machine and Node installation. The times below are single local build observations, not reproducible performance guarantees.

| Measure | Baseline | Migrated |
|---|---:|---:|
| Canonical site pages, English and French combined | 1,518 | 1,244 |
| Build time | 9.65 s | 8.47 s |
| Results overview, gzip HTML | 11,873 B | 27,741 B |
| Files overview, gzip HTML | 12,522 B | 94,339 B |
| Network overview, gzip HTML | 12,104 B | 37,140 B |
| HTTP overview, gzip HTML | 12,421 B | 38,813 B |
| English search index, gzip | 435,768 B | 512,975 B |
| French search index, gzip | 490,441 B | 570,861 B |

Chrome loaded Files from localhost three times per version with cache disabled. The original overview had 1,014 DOM elements and 71,623 transferred HTML bytes; the assembled page had 7,545 elements and 509,285 transferred HTML bytes on this uncompressed local server. Document load samples were 61–102 ms before and 207–240 ms after. The first frame after programmatic scroll was about 16.6–16.7 ms in both cases. A same-document chapter click made zero additional HTML document requests after migration. These measurements show a larger initial document and faster navigation between its already loaded chapters; they do not establish a universal speed improvement.

## Browser and site validation

- Chrome desktop and mobile, light and dark: Results, Files and Network chapter navigation, active sidebar categories, French fragment retention, legacy fragment mapping, search results targeting exact chapters, and direct HTTP chapter anchors were inspected.
- Direct canonical links into Results, Errors and HTTP worked with JavaScript disabled. The old Files Paths URL reached its canonical chapter through the static fallback without JavaScript. Chapter clicks on the open Results and Files pages issued zero HTML document requests. Browser history restored the selected section on Results.
- Static checks validate all 137 old routes in both languages, their target headings and old fragment mappings, sitemap exclusion, internal links and unique IDs.
- `npm run build` produced 1,244 canonical pages. `npm run check` and `git diff --check` passed. The localization inventory reports zero missing pages and three previously outdated Completion API translations, which already had that status at the starting Git revision.

The new Vercel edge rules still require an authenticated preview or production request to verify their behavior at the hosting layer. The preview URL returns an SSO redirect to unauthenticated GET requests. The local static server verifies generated fallback pages and client fragment mapping but does not emulate Vercel routing.

The first pull-request CI run built the site but failed in its existing external-link check because the workflow had not checked out the CLI repository referenced by pinned release links. The second run reached the HTTP reference check, which requires a different pinned Vix source revision from the other Domains. The workflow now checks out the recorded CLI revisions and the HTTP revision in a separate Vix worktree; the HTTP check accepts that explicit source root. The same reference inventory and validation rules remain in force.

The convention in the repository's `DOCUMENTATION.md` now specifies one teaching document per Standard family and Domain, modular sources where useful, stable anchors, and unchanged API reference architecture. The companion document at `~/Documents/DOCUMENTATION.md` was updated to match; that personal file is outside the site Git repository.
