# Contributing to Vix documentation

Vix is a C++ programming platform for native software development. Document the primitives developers can compose, their observable behavior, and their limits. Do not assume an application domain or present a Domain as a framework.

## Put material in the right place

- **Learn** introduces Vix through a small sequence of tasks.
- **Standard and Domains** explain programming concepts and how related public interfaces work together.
- **API Reference** documents each public identity precisely enough to use without reading implementation files.
- **Specifications** state verified contracts, invariants, restrictions, and guarantees. Separate normative statements from explanatory examples.
- **Internals** explains implementation decisions without promoting them to public guarantees.
- **Engineering** publishes technical investigations, design reasoning, decisions and bounded results. Articles should teach the engineering problem and trade-offs. Internal document handling and archive provenance belong in unpublished validation records, not public prose.

Keep technical sources under `src/content/docs/`. Publication is controlled by `content/docs-publication.json`; `_drafts` is not published. Place engineering evidence under `content/validation/`, outside the published documentation. Preserve canonical public routes unless a redirect is provided and verified.

Each Standard concept family and each Domain is one complete teaching document per language. Keep chapters in separate Markdown sources when that helps maintenance, then assemble them into the family's or Domain's single static HTML page. Give important chapters and subsections explicit, unique, stable fragment IDs shared by English and French. Link the sidebar and search results to those fragments. Preserve former chapter URLs and fragments through the verified migration maps and redirects. This rule does not reorganize API references, Toolchain, specifications, or other documentation categories; API reference identities keep their individual pages and URLs.

English is the technical source for both published languages. Follow [I18N.md](I18N.md) when adding or revising a French equivalent: preserve the public declaration and verified code, translate the surrounding contract, refresh its source fingerprint, and inspect the localized route before marking it reviewed. A French route is not complete merely because a Markdown file renders.

Publish Engineering articles under `content/pages/engineering/` and record their verified public date, type and topic in `content/engineering-publications.json`. The build derives the visible metadata, JSON-LD, search entry, sitemap entry, and RSS feed from that record. Keep original research dates distinct from publication and revision dates. Show only reader-facing metadata in the article layout: publication date, verified author when available, relevant topic and meaningful update date. The 135-document historical archive remains outside published content; its per-file inventory under `content/validation/` records provenance and editorial disposition. Extract technical knowledge from that archive only after checking the current implementation and removing private fixtures, paths, secrets, raw security investigations, internal filenames and meta-commentary about document processing.

## Write Engineering publications

Start with the technical problem. Explain its significance, difficult trade-offs, chosen approach, supporting evidence and remaining limitations in a structure suited to that subject. Use focused declarations, code fragments, diagrams, tables and measurements when they add understanding. A publication should have independent value to an experienced engineer who has never used Vix. Avoid repeated article templates, mechanical headings, audit language and phrases about how internal Markdown files were processed. Public references may point to revision-pinned public source and published specifications. Keep private provenance in `content/validation/`.

A measured result needs workload, environment, method, result and limits. Historical numbers are not current-release benchmarks unless reproduced. Security articles distinguish implementation, provider behavior, application policy and verified results without publishing sensitive procedures. Each Engineering article must receive individual editorial, source, desktop, mobile, light-theme and dark-theme review before publication.

## Establish technical evidence

Read the public header, follow relevant operations into their implementations, and inspect applicable tests before stating a contract. Record the audited source revision separately from the installed CLI version. A field or type in a header does not by itself establish operational support. Distinguish guaranteed, conditional, platform-dependent, implementation-specific, unsupported, and unverified behavior. Report implementation defects separately; do not change Vix implementation merely to make an example succeed.

Use revision-pinned source links to actual declarations and implementations. Verify every destination. Link Toolchain diagnostic identities to their dedicated diagnostic pages, and do not confuse them with library error values or compiler diagnostics. Qualify symbol links by namespace and owning type, especially for common method names.

## Write references and examples

Show the relevant **public definition or full declaration** with its actual C++ qualifiers, defaults, constraints, overloads, inheritance, and operators. A forward declaration alone is insufficient for a page about a public structure with fields. Do not expose private members as supported interfaces. Put separate declarations on separate lines in `cpp` code blocks. Use Allman braces and four-space indentation in examples.

Choose the smallest example that teaches the behavior:

1. A **fragment** shows a field, call, or ownership consequence without unrelated setup. State the required context and compile it in a suitable harness.
2. A **complete program** demonstrates an observable outcome. Build and run it with the installed Vix CLI, and show only genuine terminal output.

Use `console` or `terminal` fences for commands and their output. Prefix each command with `$ `, including commands after output. Continuation lines belong to a command when the preceding line ends with `\`. Write `\$ ` for output that literally starts with `$ ` so it is not copied as a command. Use `bash`, `sh`, or `shell` fences for script source, including multi-line recipes that are meant to be saved or adapted as scripts.
3. An **integration example** demonstrates interaction among several concepts. Keep it in a suitable learning or integration chapter rather than repeating it on every API page.

An API reference's Example section should contain a useful illustration of that API when one is meaningful, not only a link to a large example. Prefer Vix Standard I/O, arguments, results, errors, cancellation, and time facilities when they fit the subject. Use the C++ Standard Library normally where it is the appropriate tool. Never hide trust configuration, ownership, cleanup, or failure handling merely to shorten an example.

## Edit for clarity and privacy

Write direct technical English. Give each page a clear question to answer; explain the result, failure paths, lifetime, and relevant limits. Avoid marketing language, repetitive boilerplate, em dashes, and theoretical discussion that never reaches a usable interface. Use paragraphs for concepts, tables for concise comparisons, and code blocks for declarations and examples. Do not publish personal paths, private infrastructure, secrets, raw engineering qualification logs, or internal test transcripts.

State platform support at the level actually validated: source availability, successful compilation, runtime execution, and behavioral qualification are different claims. Historical releases and architectures must be clearly labeled as historical.

## Record behavior across releases

Describe the current stable contract in the main text. Add version-history rows only when a reviewed release changed observable public behavior. Use the shared status vocabulary in `content/statuses.json` and the existing table columns for version, applicability, status, behavior and limits. Separate Linux, Windows or other scoped entries when their behavior differs. An addressed defect does not imply that unrelated limitations disappeared. Leave older examples at their recorded source and execution versions.

Release explanations belong in `content/release-details.json`; API and Toolchain history records belong in `content/files-version-history.json` or `content/public-version-histories.json`. Map every declared public change to its reference routes and regression evidence in `content/version-history-coverage.json`. Add a new release entry to that map instead of changing renderer logic. Review current guides and record the reviewed stable tag in `content/docs-version-review.json`. The checks compare this tag with the signed Downloads catalog, enforce mapped histories, and compare pinned public headers with the release source. When a header changes, inspect the declaration and update only its affected inventory and generated reference. Older test transcripts remain historical evidence, not tests of the new release.

## Validate before publishing

Run `npm run build` and `npm run check`. Inspect generated pages at desktop and mobile widths, including headings, code blocks, tables, navigation, search metadata, and copy behavior. Verify internal links, fragments, source links, sitemap/search coverage, and draft exclusion. Compile fragments in an appropriate context; compile and execute complete examples after their final edit. Record what was tested, what failed, and what remains unverified in a separate engineering report. A passing build or test suite is evidence for its specific scope, not proof of every documentation claim.
