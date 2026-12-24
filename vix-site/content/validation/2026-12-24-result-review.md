# Result documentation review — 2026-12-24

Internal engineering record. This file is not a public documentation page.

## Source and environment

- Published release: Vix 3.0.2. Annotated tag object `bcb5c5c453a1241ae8b1f558b215b81fe643ca05`; **tag commit** `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`.
- Available development checkout: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. `Result.hpp` and `Error.hpp` have no diff against the published tag commit.
- Installed CLI: `vix 3.0.2`. Linux x86-64. GCC 13.3.0 and Clang 17.0.6.
- Public source: `standard/include/vix/Result.hpp`, relevant `Error.hpp`; existing tests under `standard/tests/`.
- The Vix source repository was inspected but not modified.

## Documentation changes

- The Result learning path now has 16 guides per language, including the pre-existing overview, ownership, propagation and interoperability routes. A historical `results-errors` route remains and now points to the specific Result and Error guides.
- Both `Result<T>` and `Result<void>` API pages cover every public declaration and retain historical method anchors. Compatibility anchors were also added for earlier guide and reference headings. Their source links are pinned to the published **commit**, not the annotated tag object.
- Navigation, publication inventory, French labels, example evidence, and the Standard checker were updated. The i18n checker compares technical fences while allowing text-only diagrams to be localized.
- All fifteen complete example blocks are shared byte-for-byte between EN and FR. Explanatory prose and text diagrams are localized.

## Executed checks

- Existing `result_test.cpp`: GCC 13 and Clang 17, exit 0.
- Fifteen complete guide program blocks (fourteen distinct source programs, with propagation reused in two guides): compiled and executed through the Vix 3.0.2 CLI and through GCC 13 with `-std=c++20 -Wall -Wextra -Werror -pthread`. Output matched the published transcripts.
- Eight negative compilation cases rejected as expected: four existing forbidden-type fixtures, plus array payload, default construction, deleted assignment and nonexistent `Result<void>::value()`.
- Eleven contract-fault executions ran in isolated processes: four existing fixture modes in both Debug and Release, plus `Result<void>::error()` on success, `take()` on failure and rvalue `value()` followed by lvalue access. Each exited 42 under a **test-specific** terminate handler; this exit code is not a public contract.
- A separate matrix checked copying an available and a consumed Result, moving a move-only owner, moving from an lvalue `value()` reference, rvalue `value()` consumption, rvalue Error propagation and copying `Result<void>`.
- `result_exceptions_disabled.cpp`: syntax-only GCC compilation with `-fno-exceptions` succeeded.
- GCC ASan+UBSan run of existing Result test passed with `ASAN_OPTIONS=detect_leaks=0`. LeakSanitizer with leak detection enabled could not run under this ptrace environment and reported its own fatal error; it did not report a Result defect.
- GCC ThreadSanitizer run of the synchronized two-thread guide program passed and printed `21 21`.
- Local representation observation with GCC 13 on Linux x86-64: `sizeof/alignof` were `112/8` for `Result<int>`, `Result<std::string>` and `Result<std::unique_ptr<int>>`; `104/8` for `Result<void>`. These are **not** ABI guarantees or benchmark results.
- Full site build: 1,470 pages. Internal links, publication coverage, Standard API inventory, and bilingual alternates/search/sitemap/code parity passed. Chrome headless was used to inspect EN desktop guide and reference, FR mobile guide, and a light-theme guide preview.
- GitHub source URL for the published Result commit and the cppreference `std::expected::value()` URL returned HTTP 200. The local tag commit and header contents were also checked directly.

## Limits and unrelated working-tree state

- No Result defect was confirmed by this review. The consumed-success state, terminating invalid access and lack of assignment are documented contract choices. This is not a claim that all possible defects have been excluded.
- Only Linux x86-64 was executed. No Windows, macOS, Android or WASI execution qualification was performed. No claim of universal race freedom follows from passing ThreadSanitizer.
- The site-wide `check-source-links.mjs` fails on pre-existing, uncommitted TLS pages that link to annotated tag object `bcb5c5…` as a blob source. The Result pages link to the correct commit `aa9ec37…`; TLS files were left outside this mission.
- The site-wide `check-docs-version.mjs` fails on an existing TLS overview whose historical execution evidence no longer includes its expected development version. It is unrelated to Result and was not changed here.
- After refreshing the i18n inventory, 27/27 site checks other than the two unrelated blockers above passed. The global strict i18n gate remains incomplete because earlier TLS pages still have pending review flags; all 19 Result routes have complete validation flags.
- The working tree also contains the earlier uncommitted TLS phase and four unrelated untracked reports. They were preserved. No commit, push or deployment was performed.

## Working-tree summary

- Result documentation: 12 new guides in each language (24 new pages); 4 existing guides, 2 API references and the `results-errors` navigation page revised in each language (14 revised pages).
- `git diff --stat` for the entire tracked site working tree, including pre-existing TLS changes: **100 files changed, 2228 insertions(+), 1284 deletions(-)**. Git does not include untracked guides or this report in that statistic.
- `git diff --check`: passed. Site working tree: 140 modified or untracked status entries. Vix source working tree: clean.
