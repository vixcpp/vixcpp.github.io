# Vix official website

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

The Downloads page and `/downloads/index.json` are generated from `vix-site/content/releases.json`. Refresh that file with `npm run sync:releases` inside `vix-site` after a GitHub release is published, then review the resulting diff and run `npm run build && npm run check`. The synchronization command reads GitHub's published release records and asset metadata; it accepts `GITHUB_TOKEN` for higher API limits. The build reads the legacy Minisign key from both public installers and rejects incomplete archive/signature pairs. Current-generation releases require their separately published Ed25519 trust key and signed manifest before this catalog will list them. Do not add a development candidate or a production key by hand to make the page build.

Public pages should state implemented behavior and its qualification limits. Specifications, decisions, proposals, technical reports, and research papers must keep distinct statuses. Official performance results require a controlled published environment and raw measurement data.
