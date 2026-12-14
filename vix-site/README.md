# Vix.cpp official website

This repository contains the source for [vixcpp.com](https://vixcpp.com). The maintained public documentation, engineering pages, and download information are built from `vix-site/content/pages` as a static website. Historical Vix repository documents are preserved under `vix-site/content/archive/vix-repository`; archive presence does not make a record current or normative.

The site uses Node 20 or newer and one build dependency, `marked`. To build and check it locally:

```sh
cd vix-site
npm ci
npm run build
npm run check
```

Serve `vix-site/dist` with any static HTTP server to inspect the output. The build creates permanent `index.html` paths, a documentation search index, a sitemap, and a 404 page. Vercel configuration is in `vix-site/vercel.json`; this repository change does not deploy the site.

`install.sh` and `install.ps1` at the repository root remain compatibility endpoints. The site build copies them into the static output. Release artifacts and verification data must be published separately; the website does not advertise development-stage builds as official distributions.

The Downloads catalog and `/downloads/index.json` are generated from `content/releases.json`. The `Refresh published downloads` workflow queries the GitHub Releases API hourly and after a manual dispatch. It excludes drafts, keeps prereleases separate from the latest stable release, and records the API's publication dates, release notes, asset names, sizes, digests, and direct download URLs. It commits the snapshot only when published metadata changes, so the normal website deployment refreshes the catalog without hand editing release entries. For local refresh, run `GITHUB_TOKEN=... npm run sync:releases` before the build.

Current releases are listed as installable only after their published manifest verifies against the public Ed25519 authority in `content/release-trust.json`, and every current distribution agrees with the signed manifest and GitHub asset metadata. The older Minisign key remains limited to previous-series archives. Changes to the public authority key require an explicit trust review; release automation does not create or replace it.

Public pages should state implemented behavior and its qualification limits. Specifications, decisions, proposals, technical reports, and research papers must keep distinct statuses. Official performance results require a controlled published environment and raw measurement data.

Documentation pages live under `content/pages/docs` and `content/pages/learn`. The build generates hierarchical navigation, a heading-aware search index, page anchors, previous/next links, and code-copy controls from these sources. `content/coverage-inventory.json` records the released source commit, public SDK headers, CLI commands and help options, configuration files, and diagnostic identities mapped to their maintained pages. Update that inventory against each new release; do not mark a concept guide as a completed declaration-level API reference. `npm run check` verifies the inventory routes and internal heading anchors.

The source archive intentionally omits the internal package architecture audit. That record remains in the owner's private engineering documents and must not be copied into public pages without a separate sensitivity review. Other archived files remain provenance, not automatically adopted specifications.
