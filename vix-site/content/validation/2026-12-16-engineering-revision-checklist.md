# Engineering archive and website publication checklist

Started 2026-12-16. Starting website revision: `6f03d433575d6d0f960155589f188c9e8b5c917b`. The previous page-by-page review of 510 technical pages and 12 general pages remains in `2026-12-15-site-revision-checklist.md`; this checklist records the new archival and publication work. Do not treat a checked source inventory as current normative approval.

## Archive classification

- [x] Inspected all 135 Markdown files without modifying the source archive. Individual relative paths, content hashes, headings, original purpose, historical status, date evidence, revision evidence, public disposition and privacy flags are in `2026-12-16-engineering-archive-inventory.json`.
- [x] Verified directory counts: 47 engineering, 41 diagnostics, 27 Standard, 8 architecture, 6 root, 4 distribution, 2 Registry.
- [x] Preserved the distinction between historical proposals, frozen-at-the-time contracts, implementation records, qualification evidence, and the current public contract.
- [x] Compared the selected Print, Input, Args, CLI, build-state, diagnostics, Registry, TLS/HTTP and release claims with the audited headers, CLI source, current documentation and bounded historical records. Articles label historical proposals and local qualification as such.
- [x] Checked the published Engineering tree for private paths, credentials, raw internal logs and security-sensitive reproduction details. The new publication gate checks obvious secret and local-path patterns; manual review remains necessary for future articles.

## Engineering publication architecture

- [x] Revised `/engineering/` as an editorial publication index.
- [x] Preserved existing `/engineering/decisions/`, `/engineering/proposals/`, `/engineering/reports/`, `/engineering/papers/` and `/engineering/benchmarks/` routes.
- [x] Published a research index and source-grounded articles on Standard foundations, Print, Input, Args, diagnostics, Registry trust and development latency.
- [x] Published a decisions index and contextual articles on CLI vocabulary, build state and distribution.
- [x] Published evolution index, native build history and VEP process explanation without invented proposal IDs.
- [x] Published qualification index and bounded TLS/HTTP article; corrected the pre-existing 3.0.0 report to distinguish the initial and corrected releases.
- [x] Added per-article publication metadata, structured data, search coverage, sitemap dates and RSS feed with a permanent check.
- [x] Verified Engineering internal links, local source links, public dates, revision markers and status labels against the available evidence. The current GitHub release page and read-only GitHub API call confirm eight named attachments and the corrected five-host description.

## Candidate individual publications

- [x] VEP process and relationship to current Standard.
- [x] Print research, candidate, and qualification history.
- [x] Input research, candidate, and qualification history.
- [x] Args research and qualification history.
- [x] CLI command-language decision.
- [x] Build-state ownership and native Engine evolution.
- [x] Diagnostic evidence and identity design.
- [x] Registry identity, trust, and protocol boundary.
- [x] HTTP/TLS architecture and bounded qualification.
- [x] Distribution and release-artifact verification.
- [x] Standard semantic model and the limits of historical performance evidence.

## Existing website revision and validation

- [x] Rechecked the 510 canonical page and 12 general-page inventories from the previous individual review; current source revision is unchanged. Corrected Engineering cross-references in Standard, Toolchain, TLS and HTTP. Internals remains an unpublished draft section, not a current public guarantee.
- [x] Inspected 20 Engineering pages in desktop Chrome, including every new article, and representative mobile pages from 17 major sections. Also inspected the Engineering landing on desktop and a research article on mobile at full size.
- [x] Confirmed installed `vix 3.0.0-dev.127227c`, audited Vix source `1f9d541…`, audited CLI submodule `076a8be…`, and the corrected release source commit `53e3ca9…` separately. No new complete executable example was introduced; existing example evidence remains in the prior report.
- [x] Ran build, source-backed check, Git whitespace check, Chrome rendering, internal links, search/sitemap/feed checks and private-path scan. Repeat once after final edits.
- [x] Reviewed the staged 41-file diff, verified all paths belong to the intended website revision, checked whitespace and scanned for private paths and credential patterns. The starting website worktree had no unrelated changes.

## Publication

- [x] Committed the validated website revision as `168b50ba3e44a63f5f3df8a7447d2f97b417aeac`.
- [x] Pushed it to the official website repository `main` without force; the remote advanced from `6f03d43` to `168b50b`.
- [x] GitHub reports Vercel status `success` for that commit. Production served all 23 Engineering pages and six representative non-Engineering routes with HTTP 200. Feed, sitemap, robots, and a new article matched the local generated bytes. `/install` and `/blog` returned HTTP 308; an unknown route returned HTTP 404.
- [x] Recorded commit, push and production verification evidence in the persistent engineering report. The final report amendment itself is a follow-up commit; its SHA is recorded in the final handoff.

## Source baselines and known limits

- Audited Vix source: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.
- Audited CLI submodule: `076a8be52e91219d7ed5425770acf73f28750440`. A separate older CLI clone exists but is not used as the current source authority.
- Corrected 3.0.0 GitHub release identifies source commit `53e3ca96b8f89355fa272e1c937568025de93f05`, an ancestor of the audited checkout. The local annotated tag still identifies the initial publication; current signed release metadata and the GitHub release page identify the corrected distribution.
- Installed executable: `vix 3.0.0-dev.127227c`.
- No non-Linux host behavior is qualified by this local work.
- The archive includes private and test-specific material; original documents stay outside the public website.
- The former site revision's live Registry-link gate was resolved by a read-only HTTP 200 response on 2026-12-16. Production URLs and redirects were verified after deployment.
