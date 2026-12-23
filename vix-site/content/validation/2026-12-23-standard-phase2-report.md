# Standard documentation phase 2 — internal report

Date: 2026-12-23. This file is an internal working record, outside the generated website.

## Reference and public scope

- Published version: Vix 3.0.2. Stable source tag: `bcb5c5c453a1241ae8b1f558b215b81fe643ca05`. Release metadata names `aa9ec37...` as its source commit; the Standard public headers are identical at that commit, the tag and the available development checkout (`1f9d541...`).
- Public headers inventoried: `Args.hpp`, `Cancellation.hpp`, `Completion.hpp`, `Deadline.hpp`, `Duration.hpp`, `Error.hpp`, `ErrorIdentity.hpp`, `Input.hpp`, `MonotonicClock.hpp`, `MonotonicInstant.hpp`, `Print.hpp`, `Result.hpp`, `WallClock.hpp`, `WallInstant.hpp`, and umbrella `standard.hpp`. Implementation under `vix/detail/` remains outside the public reference.
- The existing reference inventory covers 162 public identities across 33 reference pages, including template specializations and Standard error identities. Its source links now point to the stable tag. `check-standard-reference.mjs` checks inventory coverage, source hashes and links; this is not an independent proof of every prose claim or platform behavior.
- The published specifications index was consulted. Archived draft Standard specifications were not promoted to normative status; no new contractual guarantee was asserted from them.

## Architecture and coverage

The Standard portal now leads to seven conceptual families: Results, Errors, Completion, Cancellation, Time, Input and Output, and Arguments. Fifteen independent chapters were added in each language. Existing family routes and anchors remain as navigation hubs, and the conceptual navigation is separate from the symbol reference. The English and French trees use the same routes and examples.

The guides cover success and failure, ownership and consumption, error identity and context, terminal outcomes, cooperative cancellation and callback lifetime, clocks and shared deadlines, streams and conversion, and borrowed arguments. They connect related interfaces and link to the API reference, Toolchain and applicable Domain guides. The Standard landing pages describe `standard.hpp`, individual includes and target restrictions.

The 33 existing API reference pages per language were preserved. Their pinned source links were corrected from a development checkout to the 3.0.2 tag; member links for Completion were corrected to the Completion reference. Standard identities remain individually addressable. No Vix source file was modified.

## Examples and validation

All 15 autonomous conceptual C++ examples in each language show `main.cpp`, a complete program, an exact command and its observed terminal result. The same programs and terminal blocks appear in both languages. Nineteen CLI scenarios were executed with installed `vix 3.0.2` on Linux x86-64, covering success, failure, invalid arguments, cancellation, invalid input recovery and end of input. Each of the 15 programs also compiled and ran with GCC 13.3.0, C++20, `-Wall -Wextra -Werror -pthread`, against the stable headers. Four isolated contract-violation probes terminated with abort as expected. Code and transcript hashes, commands and execution flags are recorded in `standard-examples.json`. Clock observations are labeled as run-specific. Interface fragments without a standalone `main()` were not assigned artificial terminal outputs.

`npm run build` generated 1,414 pages. `npm run check` passed its full link, anchor, navigation, metadata, release, API, publication and translation checks; the Standard gate checked 162 identities, 33 reference pages and 15 complete examples. `npm run check:i18n` passed at 707 English and 707 French pages. Headless Chrome inspection covered the Standard portal on desktop and the Results and Input guides on mobile. The sitemap and canonical metadata passed the site checks. The external `std::expected` reference was opened and checked for its subject, and the pinned Standard GitHub source link was read through the GitHub integration.

An optional deep local source-link check could not resolve a pre-existing Toolchain submodule Git object (`484e4c...`) absent from the local checkout. That exact source link was fetched through the GitHub integration and its destination confirmed. The required site checks passed. The example executions do not establish equivalent runtime behavior on macOS, Windows, Android or WASI.

## Technical questions for separate engineering work

- `CancellationSource`: after a move, `token()` returns an empty token, while `request_cancel()` and `is_cancel_requested()` access the moved-away state in the available implementation. The guide tells callers to reassign the source before those calls. The public contract should explicitly settle whether other moved-from operations are prohibited and how violations are classified. This is a contract clarification, not a change to Vix in this task.
- Standard normative specifications: several detailed behavior, resource and concurrency guarantees are not yet available as approved, versioned public specifications. The guides distinguish established API behavior from unsupported guarantees; normative wording should be reviewed when those specifications are approved.
- Cross-platform qualification: the documentation states Android/WASI restrictions close to Print and Input. These examples were exercised only on Linux x86-64. Actual execution and qualification on other hosts and targets remain separate work.

This phase did not rewrite the Domain, Toolchain or Vix Standard implementations. Earlier authorized Phase 1 website work remains in the same local working tree and must be included in any coherent publication of these routes. The separate local `vix-site/public/assets/site.css` change is not part of this task and must stay unstaged.
