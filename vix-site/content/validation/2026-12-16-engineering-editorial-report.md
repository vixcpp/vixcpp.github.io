# Engineering editorial revision report

Date: 2026-12-16. This report is not part of the published site. It supersedes the editorial conclusions of the initial Engineering publication report; the earlier 135-document archive inventory remains a research source.

## Scope and baselines

- Starting website commit: `72267b8d4c83cf154abce4aa5a22504cc9a83224`; clean working tree.
- Audited Vix source: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.
- Audited CLI submodule: `076a8be52e91219d7ed5425770acf73f28750440`.
- Installed executable: `vix 3.0.0-dev.127227c`.
- The original 135 documents under `~/Documents/docs` were read as internal references and were not edited or copied to public pages. Their individual classification remains in `2026-12-16-engineering-archive-inventory.json`.

## Editorial changes

All 23 published Engineering routes were rewritten or revised individually: 14 dated articles and nine landing/category pages. Stable URLs were retained. The previous articles' internal filenames, source-stage histories, private-experiment language and archive-processing commentary were removed from public prose. The new articles discuss output semantics, input parsing, borrowed arguments, shared operation vocabulary, diagnostic evidence, development latency, Registry trust, CLI language, build-state ownership, release distribution, native planning, Standard evolution, TLS/HTTP boundaries and release qualification. The Args article includes a historical prototype comparison with workload, compiler, repetitions and limitations; it does not claim current-release performance.

The Engineering landing page now organizes articles by subject and links recent work. Its purpose is publication discovery rather than archive classification. The article template centers a 790px reading column, removes repeated heading borders, and displays only subject and verified publication/update dates. No author was invented. The internal `status` field was removed from the publication manifest and is no longer rendered. Existing canonical routes, RSS, sitemap, search and JSON-LD remain.

The permanent documentation guide now requires Engineering articles to explain technical problems, trade-offs and evidence without public archive provenance. The Engineering publication gate rejects common internal filename and provenance phrases.

## Internal source mapping

This mapping is retained here only for future editorial verification.

| Public route | Internal research used |
| --- | --- |
| `/engineering/research/print/` | `engineering/vix-print-research.md`, candidate contract and final qualification, `standard/include/vix/Print.hpp` |
| `/engineering/research/input/` | Input research, candidate and final qualification, `standard/include/vix/Input.hpp` |
| `/engineering/research/args/` | Args research and final qualification, `standard/include/vix/Args.hpp` |
| `/engineering/research/standard-model/` | `standard/02-principles.md`, scope, foundation and execution chapters, Standard headers |
| `/engineering/research/diagnostics/` | Diagnostics architecture, convergence and qualification series, current diagnostic representation and catalog |
| `/engineering/research/development-latency/` | `VIX_PERFORMANCE_CONTRACT_RESEARCH.md`, current Toolchain workflow |
| `/engineering/research/registry-identity-and-trust/` | Registry architecture audit and protocol reconstruction, current CLI Registry and publication source |
| `/engineering/decisions/cli-language/` | CLI research and contract, current `vix -h` and command source |
| `/engineering/decisions/build-state/` | Build-state research and contract, current NativeBuildState source |
| `/engineering/decisions/distribution/` | Four distribution research documents, current release workflow and catalog |
| `/engineering/evolution/native-build-engine/` | Native planner and package graph research, current NativeBuildPlanner source |
| `/engineering/evolution/vep-process/` | Standard evolution README and VEP process document |
| `/engineering/qualification/tls-http/` | TLS/HTTP research and qualification series, current TLS/HTTP implementation and public contracts |
| `/engineering/reports/vix-3-0-0-qualification/` | Public GitHub release, signed website catalog, release history and qualification workflow |

## Verification

- `vix --version` and `vix -h`: installed CLI version and current commands inspected.
- Focused Print, Input and Args fragment context compiled and executed via installed `vix main.cpp` with local stdin and one program argument. Exit 0; observed `argument` and `count: 7 ready: true` after compilation messages.
- CLI example `vix new example`, `vix build`, `vix run` executed in a disposable local directory, exit 0; generated program printed `Hello, world!`.
- `npm run build`: 538 pages built.
- `npm run check`: passed; 23 Engineering routes and 14 dated articles present in search, sitemap and feed.
- `VIX_SOURCE_ROOT=/home/softadastra/vixcpp/vix npm run check`: passed, including 136 unique pinned Vix/CLI files verified in local Git objects.
- `git diff --check`: passed.
- Headless Chrome rendered all 23 Engineering routes at 1440px and 390px in both light and dark themes: 92 renders. DOM checks found no page overflow, missing images, theme mismatch or desktop reading-column alignment failure. Contact sheets and full-size landing, Print and Args views were inspected visually. The Args measurement table was shortened to fit mobile width.
- Browser metrics are stored in `2026-12-16-engineering-render-metrics.json`; screenshots were temporary local validation artifacts, not published.

## Limits

The prototype Args numbers were not reproduced against the installed release. Browser checks cover Chrome in one local Linux environment; they are not cross-browser or assistive-technology qualification. The release report does not independently execute every published binary. The TLS/HTTP article describes boundaries and bounded tests, not an independent security audit or comprehensive protocol compliance result. The current public specifications and API references remain the authority for programming contracts. No Vix implementation repository was modified.

## Publication status

The site revision was committed as `23341ffdfe9b815cd688f61a19d6fcdf21bb4f42` and pushed to `origin/main` without force. GitHub reported Vercel deployment status `success` for that commit. All 23 production Engineering pages, the Engineering feed, sitemap, robots file and three representative documentation pages were byte-identical to local generated output. The production search index matched the local hash. `/install` and `/blog` returned HTTP 308 to their established destinations; an unknown Engineering route returned HTTP 404. The individual page checklist is `2026-12-16-engineering-editorial-review.md`. This final report amendment is a separate nonpublished commit; its SHA belongs in the final handoff.
