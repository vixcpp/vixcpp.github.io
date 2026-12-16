# Vix.cpp Engineering publication and website revision report

Date: 2026-12-16. This is an engineering record outside the generated website. A passing website check is not an independent audit of all Vix behavior.

## Original state and source authority

- Website starting revision: `6f03d433575d6d0f960155589f188c9e8b5c917b`, clean working tree.
- The prior individual review covered 510 canonical documentation pages and 12 general pages, including the original seven Engineering pages. The original website had 522 generated pages. Its page-by-page record remains `2026-12-15-site-revision-checklist.md`.
- Audited Vix source: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. Audited CLI submodule: `076a8be52e91219d7ed5425770acf73f28750440`.
- Installed executable: `vix 3.0.0-dev.127227c`. It is not assumed to match the audited source byte for byte.
- The corrected public Vix 3.0.0 release identifies source commit `53e3ca96b8f89355fa272e1c937568025de93f05`, an ancestor of the audited source. The initial release used `fa7bbb0153c202f32dbd1630473c537d0ac762c8` and was superseded.

## Historical archive and classification

The private source archive contained exactly 135 Markdown files: 47 engineering, 41 diagnostics, 27 Standard, 8 architecture, 6 root Toolchain and research, 4 distribution, and 2 Registry. The originals were neither modified nor copied into publication sources. The machine-readable inventory records each relative path, SHA-256, title, structural subject, opening status and revision evidence, date evidence or its absence, historical status, sensitive-material marker, editorial destination, and applicable diagnostic reference. All 38 archived diagnostic identity files map to existing current diagnostic reference routes; the remaining three diagnostic documents are catalog or presentation research.

Of the 135 records, 93 triggered a conservative marker for private paths, internal fixtures or similarly sensitive material. A marker calls for review; it does not imply that every file contains a secret. Fourteen records have no assigned public synthesis and remain internal evidence only. Other records are mapped to a *related* public synthesis, not published verbatim or automatically adopted. The internal roadmap and the unfrozen Registry protocol remain in their historical status. The archived Standard conformance and profile chapters are proposals until incorporated into an applicable published Standard revision.

## Engineering publications

The generated site now has 23 Engineering pages, including 14 individually dated articles. Thirteen articles and three category pages were added to the original seven pages. The landing page now organizes recent work and subjects, while preserving the existing public category and report routes.

The new public syntheses cover the Standard's common model, Print, Input, Args, diagnostics, Registry trust, development latency, CLI vocabulary, build-state ownership, distribution, the VEP process, native Engine evolution, and TLS/HTTP qualification. The 3.0.0 release report was corrected because it previously presented the initial Linux-only release as though it were the current distribution. It now identifies the initial event, the five-host corrected publication, manifest sequences 192 and 193, and the distinct source commits. No private security procedure or raw internal qualification transcript was copied into the published section.

The VEP page preserves the historical observation-to-release path and the six recommended proposal states. It explicitly leaves numbering, review authority and related governance decisions unresolved. No historical document received a fabricated VEP identifier or acceptance status.

## Website integration and visual work

`content/engineering-publications.json` is the publication metadata authority. The static builder emits visible dates and status, TechArticle JSON-LD, Open Graph publication dates, canonical URLs, Engineering search entries, sitemap modification dates and `/engineering/feed.xml`. Metadata excerpts now end at word boundaries. The documentation search label accurately states that Engineering articles are included. `scripts/check-engineering-publication.mjs` checks article metadata, source routes, search, sitemap, feed, privacy patterns and the 135-file archive inventory.

Engineering uses the existing Vix visual system with a narrower reading measure, restrained publication metadata and section rules. The broader header, sidebar, code treatment and theme remain as before. Cross-links were added from relevant Standard, Toolchain, TLS and HTTP chapters to the new historical context. No new C++ example was introduced; prior compiled and executed example evidence remains applicable to unchanged code blocks.

## Validation evidence

- `vix --version` and `vix -h` executed against the installed Toolchain.
- The archive inventory script identified all 135 source files without modifying them; the generated inventory was checked for personal paths, local URLs and credential patterns.
- `npm run build` generated 538 pages. `npm run check` passed the existing link, diagnostic, source, download and API coverage checks plus the Engineering publication gate. With `VIX_SOURCE_ROOT` set, 137 unique pinned Vix and CLI files were verified in local Git objects.
- The current source release commit was confirmed as an ancestor of the audited checkout. The current GitHub release page and read-only API response confirmed the corrected publication date and eight named attachments, including five host archives. The live Registry destination returned HTTP 200.
- Headless Chrome rendered 20 Engineering pages, including every new article, at desktop width. The Engineering landing and a research article were inspected at full size on desktop and mobile. Chrome also rendered 17 representative major-section routes at mobile width. No visible overflow or broken layout was found in those inspected views.
- `git diff --check` passed after the documented edits. A final repeat is required immediately before publication.

## Limits and pending publication gate

The 510 previously reviewed documentation pages were not all re-executed against a newer SDK in this pass; their source baseline has not changed. The 36 drafts remain unpublished. Internals remains a draft section. The archive inventory is a per-document structural and editorial classification, while detailed current-source comparison was concentrated on subjects actually synthesized for public publication.

An earlier local DNS failure was transient; subsequent read-only Registry, GitHub API and Git remote requests succeeded. The corrected five host archives were not downloaded and executed during this website revision. Neither the Engineering articles nor previous Domain tests imply complete production, security or platform qualification. Known implementation limitations remain in the public Domain and Toolchain chapters and in the previous revision report.

The site uses `vix-site/vercel.json` for a static Vercel build. The local Vercel CLI is logged out, so production deployment was verified through the configured GitHub integration and the live website.

## Publication outcome

The final staged diff contained 41 intended website files and passed `git diff --cached --check`. A scoped privacy scan found no personal filesystem paths, private keys or obvious credential values in the new public Engineering material or inventory. The website revision was committed as `168b50ba3e44a63f5f3df8a7447d2f97b417aeac` and pushed to `origin/main` without force. The remote advanced from `6f03d433575d6d0f960155589f188c9e8b5c917b`. GitHub reported the Vercel deployment status for the commit as `success`.

After deployment, 23 Engineering routes and six representative non-Engineering routes returned HTTP 200 and the expected local page titles. The production RSS feed, sitemap, robots file, and Print history article were byte-identical to the local generated files. `/install` and `/blog` returned HTTP 308 to their maintained destinations. An unknown route returned HTTP 404. These checks establish publication of the inspected static output; they do not test every browser, network path or future Vercel rebuild. The final handoff records the SHA of the follow-up report commit.
