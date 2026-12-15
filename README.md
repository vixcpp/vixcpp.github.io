# Vix official website

This repository contains the source for [vixcpp.com](https://vixcpp.com). The maintained public documentation, engineering pages, and download information are built from `vix-site/content/pages` as a static website. Historical Vix repository documents are preserved under `vix-site/content/archive/vix-repository`; archive presence does not make a record current or normative.

The site uses Node 20 or newer with `marked` and `highlight.js` for static content rendering. To build and check it locally:

```sh
cd vix-site
npm ci
npm run build
npm run check
```

Serve `vix-site/dist` with any static HTTP server to inspect the output. The build creates permanent `index.html` paths, a documentation search index, a sitemap, and a 404 page. Vercel configuration is in `vix-site/vercel.json`. Commits to `main` are deployed through the connected production integration; confirm its deployment status before claiming a page is public.

Documentation routes normally use `vix-site/content/pages/<route>/index.md`. The Files Domain is the explicit exception: tracked pages under `vix-site/src/content/docs/domains/files/` replace the legacy Files pages during the build. Other drafts under `src/content/docs/` are not published by this mapping. `vix-site/content/coverage-inventory.json` records the pinned release source, command and format coverage, diagnostic identities, and validation evidence. The check script compares it with published pages and can also compare the pinned CLI source and extracted release executable when `VIX_SOURCE_ROOT` and `VIX_DOC_CLI` are set.

`install.sh` and `install.ps1` at the repository root remain compatibility endpoints. The site build copies them into the static output. Release artifacts and verification data must be published separately; the website does not advertise development-stage builds as official distributions.

The Downloads page and `/downloads/index.json` are generated from `vix-site/content/releases.json`. Refresh that file with `npm run sync:releases` inside `vix-site` after a GitHub release is published, then review the resulting diff and run `npm run build && npm run check`. The synchronization command reads GitHub's published release records and asset metadata; it accepts `GITHUB_TOKEN` for higher API limits. The build reads the legacy Minisign key from both public installers and rejects incomplete archive/signature pairs. Current-generation releases require their separately published Ed25519 trust key and signed manifest before this catalog will list them. Do not add a development candidate or a production key by hand to make the page build.

Public pages should state implemented behavior and its qualification limits. Specifications, decisions, proposals, technical reports, and research papers must keep distinct statuses. Official performance results require a controlled published environment and raw measurement data.
