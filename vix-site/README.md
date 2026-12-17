# Vix.cpp official website

This repository contains the source for [vixcpp.com](https://vixcpp.com). Technical documentation lives in `vix-site/src/content/docs/`; general website pages live in `vix-site/content/pages/`. The build combines them into a static website. Historical Vix repository documents are preserved under `vix-site/content/archive/vix-repository`; archive presence does not make a record current or normative.

The site uses Node 20 or newer and the `marked` and `highlight.js` build dependencies. To build and check it locally:

```sh
cd vix-site
npm ci
npm run build
npm run check
```

Serve `vix-site/dist` with any static HTTP server to inspect the output. The build creates permanent `index.html` paths, a documentation and Engineering search index, an Engineering RSS feed, a sitemap, and a 404 page. Vercel configuration is in `vix-site/vercel.json`. Deployment follows the repository's configured Vercel integration when `main` is published; a local build does not deploy the site.

`install.sh` and `install.ps1` at the repository root remain compatibility endpoints. The site build copies them into the static output. Release artifacts and verification data must be published separately; the website does not advertise development-stage builds as official distributions.

The Downloads catalog and `/downloads/index.json` are generated from `content/releases.json`. The `Refresh published downloads` workflow queries the GitHub Releases API hourly and after a manual dispatch. It excludes drafts, keeps prereleases separate from the latest stable release, and records the API's publication dates, release notes, asset names, sizes, digests, and direct download URLs. It commits the snapshot only when published metadata changes, so the normal website deployment refreshes the catalog without hand editing release entries. For local refresh, run `GITHUB_TOKEN=... npm run sync:releases` before the build. Version-specific explanations for the Downloads page live in `content/downloads-notes.json`; keep artifact identities, dates, sizes, and URLs in the synchronized and verified release catalog.

Current releases are listed as installable only after their published manifest verifies against the public Ed25519 authority in `content/release-trust.json`, and every current distribution agrees with the signed manifest and GitHub asset metadata. The older Minisign key remains limited to previous-series archives. Changes to the public authority key require an explicit trust review; release automation does not create or replace it.

The `/releases/` history and version pages are generated from the same validated catalog. Every published tag receives a stable page; older records show only available publication metadata and assets. Reviewed explanations and verified source/submodule identities for selected releases live in `content/release-details.json`. Add an entry there when a version needs a detailed public account; do not copy artifact digests, sizes, dates, or URLs into it. Current Vix 3 artifact tables come only from manifests verified against `content/release-trust.json`. `scripts/check-releases.mjs` checks route, search, sitemap, asset and signing boundaries. The Downloads page remains the installation entry point.

Public pages should state implemented behavior and its qualification limits. Specifications, decisions, proposals, technical reports, and research papers must keep distinct statuses. Official performance results require a controlled published environment and raw measurement data.

## Documentation sources and publication

Write technical pages under `src/content/docs/`. Place a section overview in its `index.md` and ordinary chapters beside it, for example `domains/example/index.md` and `domains/example/getting-started.md`. General pages such as Downloads and Community belong under `content/pages/`. The release and API inventories in `content/` are machine-readable evidence, not alternate Markdown sources. `dist/` is generated output.

`content/docs-publication.json` controls what is public. Add a reviewed conceptual page's path, relative to `src/content/docs/`, to its `published` list. Add a completed API reference under `reference/<domain>/`, then register its source tree and symbol inventory in `references`. This publishes the whole reference tree and registers its symbols for qualified linking and signature navigation; individual symbol pages do not need separate publication entries. Keep unfinished work under `src/content/docs/_drafts/`. Drafts remain authored sources but are excluded from public routes, navigation, search, sitemap and coverage. Move a draft into its final path and update the manifest when it is ready. Publication and sidebar placement are separate decisions.

The route follows the source path: `domains/files/opening-files.md` becomes `/docs/domains/files/opening-files/`, and `domains/files/index.md` becomes `/docs/domains/files/`. A page may also use `opening-files/index.md`, but the build rejects two published sources that normalize to the same route. `src/content/docs/learn/` is the deliberate exception: its pages retain `/learn/` routes. Diagnostic identifiers keep their case. Do not edit generated HTML in `dist/`.

The build rejects missing, empty or unclassified published sources, duplicate routes, malformed publication metadata, and reference identities without a published page. Its recursive navigation data in `scripts/build.mjs` controls sidebar order and previous/next links; it does not select publication. When adding a domain, add its conceptual navigation entry there after publishing its pages. Files demonstrates a grouped chapter sequence and a compact API reference sidebar. Search and sitemap entries come from the published route set automatically. Symbol links are registered from the reference inventories; ambiguous unqualified names remain unresolved until the page supplies context or a qualified name.

`content/coverage-inventory.json` records the released source commit, public SDK headers, CLI commands and help options, configuration files, and diagnostic identities mapped to their maintained pages. Update it against each new release; do not mark a concept guide as a completed declaration-level API reference. The Files reference generator is `scripts/generate-files-reference.py`; its inventory is `content/files-api-inventory.json`, and its source revision must remain pinned. `src/generated/docs-content/` belonged to an older, unconsumed rendering experiment and was preserved under `content/archive/generated-docs-content/`. It is not a publication input. Any future generated metadata must be reproducible from the canonical Markdown sources and registered inventories.

Status IDs, categories and presentation tones are defined in `content/statuses.json`; their public meanings are in `/docs/statuses/`. Files version-history rows are maintained in `content/files-version-history.json`. To update only the affected reference tables, run `VIX_FILES_SOURCE_ROOT=/path/to/pinned-vix python3 scripts/generate-files-reference.py --history-only` from `vix-site/`. The source checkout must match the inventory's revision. The release renderer uses the same status vocabulary for qualification labels. `npm run check` verifies the rendered rows, links and theme contrast.

Run `npm run build` and `npm run check` after changing documentation. The checks cover internal links and fragments, downloads, Toolchain and Diagnostics coverage, Files API coverage and signature links. `scripts/check-docs-publication.mjs` verifies that the published source set matches search and sitemap output and that drafts stay private. The migration's before-and-after route comparison is recorded under `content/validation/`.

The source archive intentionally omits the internal package architecture audit. That record remains in the owner's private engineering documents and must not be copied into public pages without a separate sensitivity review. Other archived files remain provenance, not automatically adopted specifications.

## Engineering publications

Engineering source pages live under `content/pages/engineering/`. Category indexes explain the evidentiary role of research, decisions, evolution, qualification and reports. A publication has a stable route and an entry in `content/engineering-publications.json` with its public date, type, topic and status. Add an `updated` date only when the public article is revised. The build derives visible publication metadata, structured data, sitemap modification date, search inclusion and `/engineering/feed.xml` from this manifest. It rejects missing article pages; `npm run check` also rejects articles without metadata and checks feed, search, sitemap and privacy boundaries.

The historical engineering inventory is `content/validation/2026-12-16-engineering-archive-inventory.json`. It records each of 135 source documents by relative name, hash, status evidence and editorial destination. The original private archive is not a build input and must not be copied into `content/pages/`. A public synthesis must distinguish historical research, a stage-specific decision, implemented behavior, qualification evidence and a current contract. The contributor rules in `DOCUMENTATION.md` apply to these pages.
