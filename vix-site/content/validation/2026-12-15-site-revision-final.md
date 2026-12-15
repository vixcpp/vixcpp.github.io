# Vix.cpp website revision: engineering report

Date: 2026-12-15. Status: published-page revision and local validation complete; live verification of the Registry destination remains blocked by external DNS and retrieval failures. The page-level record and exact open gate are in `2026-12-15-site-revision-checklist.md`. This report describes documentation work, not independent software qualification.

## Source and publication baselines

- Website starting revision: `26cd1f2269df83c38fae7a00c796b96edb98ecf1`.
- Audited Vix source: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`.
- Audited CLI submodule: `076a8be52e91219d7ed5425770acf73f28750440` in the separate `vixcpp/cli` repository.
- Installed executable and matching SDK: `vix 3.0.0-dev.127227c`. The installed development revision is distinct from the source revisions above.
- The published 3.0.0 release and its corrected cross-platform distribution were checked against the current GitHub release page and the site's signed-release catalog checker.

## Coverage and changes

All 510 canonical documentation pages and 12 general website Markdown pages were individually reviewed. The original inventory contained 504 canonical pages; six individual Standard input error references were added during the revision. The 36 `_drafts` files were classified as unpublished alternatives and verified absent from routes, search, and sitemap. `npm run build` produces 522 pages in total. At the final diff review, 497 existing technical pages and one general page had tracked edits; six new reference pages were added. Many edits are editorial punctuation and source-link repairs, so this count must not be read as 503 independent API changes.

The revised public reference has 335 pages. Its identity checks account for 166 Files, 162 Standard, 59 Concurrency, 142 Process, 86 Network, 57 TLS, and 89 HTTP public identities. All 61 original forward-declaration candidate pages, including the 47 remaining after the first correction batch, were examined. A final scan found no forward-declaration-only class or struct line in a reference page. Six previously aggregated Standard input error identities now have individual pages. The 41 Toolchain diagnostic pages were reviewed against the catalog and classifier. The 22 reference pages without an Example heading are indexes or the coverage inventory; no link-only Example section remains.

All Standard, Files, Concurrency, Process, Network, TLS, HTTP, Toolchain, installation, platforms, Learn, Specifications, diagnostics, reference, and general website pages are recorded individually in the checklist. The published Specifications section currently contains a landing page, not normative specification chapters. Its status is stated plainly; no archived proposal was promoted to a specification. The site retains its established routes and layout.

Examples were simplified where setup obscured the contract: several single-target Domain programs now use direct `vix main.cpp`, the Toolchain run and plugin pages no longer publish internal fixture transcripts, and the native manifest reference no longer claims a Git package linkage demonstrated by the audited native planner. Focused syntax-checked fragments were added to type and configuration references. Public examples use Vix facilities where appropriate. The final published Markdown scan found no `<iostream>`, `std::cout`, `std::cerr`, or `std::cin` use.

Technical corrections include the optional `vix.package.toml` status for a minimal executable plugin, the native planner's `package-uses` limitation, explicit source/installed-CLI revision separation, and correction of 108 links that attempted to address CLI submodule files through the root Vix repository. All 133 unique pinned Vix and CLI source files and 603 cited line anchors were checked against the local Git objects. Internal links and fragments pass the generated-site checker. Published Markdown no longer uses em dashes outside code blocks; its generators and diagnostic title checks were updated accordingly.

## Examples and validation evidence

The per-Domain evidence files under `content/validation/` record source hashes, commands, output and revision context. They include 57 current Files C++ blocks with 29 complete programs executed through the installed CLI, 11 Standard examples, six Concurrency programs, six Process programs, three Network programs, one authenticated TLS integration example, and three HTTP integration examples. The TLS example used disposable local credentials and checked both successful authentication and rejected trust/name mismatches. Toolchain help, native project, direct-source, diagnostic and manifest examples were checked in the page-by-page progress record. Fragments were compiled in suitable C++20 contexts against the installed matching SDK where meaningful. These executions are evidence for the stated Linux x86-64 configuration, not universal race, security, or platform qualification.

Final local commands passed:

```console
npm run build
npm run check
VIX_SOURCE_ROOT=/home/softadastra/vixcpp/vix npm run check
git diff --check
python3 -m py_compile scripts/generate-files-reference.py
```

The build emitted 522 pages. Both check modes verified 510 canonical documentation routes, matching search and sitemap entries, draft exclusion, download catalog integrity, API/diagnostic inventories, local links and fragments, and example evidence. The second check mode additionally verified pinned source files and line anchors through local Git objects and compared the Toolchain catalog with the CLI submodule. These checks do not establish correctness of every implementation path.

Headless Chrome was used to inspect desktop TLS and mobile HTTP pages. A browser interaction check verified Toolchain's initial open state with nested sections closed, stored manual collapse and reopening across navigation, the unchanged initial Standard state, stored dark theme, and the mobile navigation toggle. A clipboard check verified that Copy commands and Copy transcript copied exactly their respective command nodes and code text. CSS contains visible keyboard focus styling; native `details`/`summary` elements retain their browser keyboard behavior. Other browsers and assistive technologies were not independently tested.

Permanent maintenance checks now include structural pinned source-link validation, optional local Git-object and line-anchor validation, diagnostic/source inventory checks, API identity coverage, route and fragment checks, search/sitemap coverage, draft exclusion, localhost navigation rejection, and example hash checks. `DOCUMENTATION.md` records the editorial and validation policy for future contributors.

## Implementation risks and limits retained in public documentation

The audited Files implementation has known destructive-operation defects: `copy_file()` can damage a source when both paths identify the same file and POSIX failure cleanup can remove an existing destination; `remove_tree()` can fail after enumeration and does not reliably enforce its symbolic-link contract. The native Toolchain planner does not yet represent target `package-uses`, passes some `interface` usage to a compiled declaring target, and does not forward the tested platform option to a true cross compiler in the observed native path. These are described as current limitations, not promoted to guarantees. A stale HTTP streaming comment in the implementation remains an implementation documentation defect. No Vix implementation files were changed.

Only Linux x86-64 behavior was executed locally in this revision. Source availability, host release artifacts, cross-compilation inputs, compilation, runtime execution and meaningful behavioral qualification remain distinct. Windows, macOS, ARM64, Android and WASI behavior was not independently rerun here. Sanitizer and stress results referenced in earlier Domain engineering evidence were not treated as proof of complete memory, concurrency, protocol or cryptographic correctness. No independent security audit or certification is claimed.

## External-link blocker

The RFC Editor's live pages for RFC 3986, 5246, 5280, 9325, 9525, 9846 and 9110 were retrieved; RFC 9846 confirms that it obsoletes RFC 8446 and RFC 5246. The cited OpenSSL 3.5 `SSL_set1_host` and `SSL_shutdown` pages, current GitHub release and security policy, vixcpp.com and softadastra.com were also retrieved. RFC 9111 and RFC 9112 were subsequently retrieved from their exact RFC Editor info destinations. The Registry site could not be fetched reliably: direct local attempts failed with temporary DNS resolution errors, and the web retrieval service returned connection or accessibility errors. Its link retains the official destination and no defect has been inferred from this failure. The external-link gate remains open in the checklist for a later network-capable verification pass.

The revision was prepared in the working tree without publication. A subsequent user message authorized commit, push and deployment. Publication outcome is reported separately from the documentation validation results above.
