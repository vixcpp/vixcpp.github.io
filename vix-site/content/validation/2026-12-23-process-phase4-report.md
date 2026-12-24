# Process documentation, Phase 4 — internal review

This is a working report under `content/validation/`. It is not a published documentation page.

## Reference and scope

- Documented release: Vix **3.0.2**. The peeled `v3.0.2` source commit is `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`. The Process subtree is byte-identical between this tag and the local development HEAD used for investigation; the installed CLI used for execution reports `vix 3.0.2`.
- The ten public headers are `ChildInput.hpp`, `ChildOutput.hpp`, `Environment.hpp`, `Errors.hpp`, `Executable.hpp`, `ExitStatus.hpp`, `Process.hpp`, `ProcessDomain.hpp`, `ProcessSpec.hpp` and `Stdio.hpp`.
- The pinned inventory contains **142 public identities**: 12 types, 106 members, one free function (`spawn`), one enum (`ExitKind`), two enumerators and 20 error identities in `vix.process`. Private `detail` declarations and native handles are excluded.
- Process SDK construction depends directly on Standard and Files, not on Concurrency. Linux, macOS and Android use the POSIX provider; Windows uses its native provider. The WASI Preview 2 build has a compiled unsupported-launch provider.
- The Vix source worktree was not edited. Existing Phase 3 site changes, including the user's `public/assets/site.css`, were preserved. No commit, push or deployment was performed.

## Documentation architecture

- Retained the existing Process overview, ten specialized conceptual routes and API index. Added one specialized route, `guarantees-and-limitations/`, in both languages; the Process sidebar and publication inventory include it.
- The overview now explains the parent/child boundary, Standard and Files dependencies, SDK selection, lifecycle and choices among functions, threads, Concurrency, direct child launch and an explicit shell.
- Guides cover executable selection and argument boundaries; environment and child working directory; stream policies, pipe ownership, partial byte transfers and deadlocks; waiting outcomes; cancellation and deadlines; termination and cleanup; object ownership and concurrent access; target availability and security; guarantees and troubleshooting.
- Kept **39 permanent reference routes per language** for types, the free function, enum and individual errors. A shared `reference-model.mjs` presentation function now formats Process through the same header, declaration and section layout used by Files while retaining member anchors and legacy `#declaration` and `#related-documentation` aliases. This is a reusable presentation change, not a second Process-only design system.
- The Process reference checker now compares header hashes and 20 error declarations with the **published tag**, not the development checkout. The documentation version review classifies Process as current 3.0.2 documentation.
- No approved standalone normative Process specification was found in the published specifications index or the source contract files. The guides link public interface references and distinguish current provider behavior from established contracts; no new normative specification was created.

## Examples and observed results

Seven complete examples are pinned by source and transcript digests in `process-examples.json`. All seven were compiled and executed with Vix 3.0.2 on **Linux x86-64**; no Windows, macOS, Android or WASI runtime result is claimed. Build progress can vary and is kept separate from program output.

| Example | Observed program output and outcome |
| --- | --- |
| First launch, Git prerequisite | `git version 2.43.0` and `Git succeeded: true`; exit 0. The Git version is host dependent. |
| Two native executable targets | `Child received: two words` and `Child succeeded: true`; exit 0. The parent receives the actual child artifact path instead of deriving a sibling from `argv[0]`. |
| Environment, arguments and working directory | `arg0=[two words] arg1=[] env=sample cwd=work-area`; exit 0. |
| Parent writes stdin and captures stdout | `sample`; exit 0. |
| Parent captures stdout and stderr separately | `stdout: result` and `stderr: diagnostic`; exit 0. The demonstration child produces bounded output, which makes sequential draining safe in this example only. |
| Constrained wait | `wait timed out; termination observed` and `wait cancelled; termination observed`; both runs exit 0. The child is controlled through piped stdin; the parent explicitly terminates and observes it after the constrained wait. Timing itself is not presented as deterministic. |
| Error identity and lifecycle checks | `true true true true`; exit 0, covering invalid argument, missing executable, absent pipe and termination after observed exit. |

The new stderr and constrained-wait source blocks were compared byte-for-byte with the executed temporary projects before publication. The two-target manifest and both source files were likewise compared with the tested native project. The checker now discovers multiple autonomous programs in a chapter, so a second example cannot silently escape the evidence inventory.

## Validation

- `npm run build`: **passed**, 1,416 generated pages.
- `npm run check`: **passed**, including internal links and anchors, pinned source links, source inventories, publication indexes, redirects, navigation, sitemap, canonical metadata and Process reference coverage. Process checker: 142 identities, 39 reference pages and seven compiled examples recorded.
- `npm run check:i18n`: **passed in strict mode**; 708 English and 708 French routes, none missing or outdated. All 52 Process conceptual/reference routes were reviewed and marked complete after link and metadata validation. The code fences match across languages.
- All 13 distinct GitHub Process blob destinations used in the changed scope returned HTTP 200 and displayed the requested filename. Their repository, commit and path were also checked against local Git objects. Two historical CLI source revisions elsewhere in the site were unavailable locally; the site-wide source-link checker explicitly reported that limit.
- `git diff --check`: passed. The Vix source repository remains clean.
- Rendered pages were inspected with Chrome at desktop and mobile viewport sizes: Process overview, French getting started and French Process type reference. The mobile C++ declaration remains horizontally scrollable within its panel; no layout break was observed. The site's analytics-consent overlay was visible during inspection.

## Technical limitations and questions

1. **Relative `PATH` with a relative child working directory on POSIX:** current lookup can resolve a candidate against a different directory than the eventual launch context. The guides recommend an absolute child directory or selected executable path for this configuration. This is an implementation limitation, not a universal POSIX rule; its intended contract needs engineering review.
2. **Wait event races:** the provider currently checks observable child termination before cancellation and deadline conditions within its loop. The exact temporal priority across a concurrent exit, request and deadline has no separately approved Process specification. The guides explain possible outcomes without promising a universal event order.
3. **Abandoned child and thread safety contracts:** the POSIX provider uses a process-lifetime reaper for abandoned child records, while Windows releases the observation handle. The precise public guarantees for reaper progress, concurrent `wait()`/`terminate()` and methods on the same C++ object should be approved separately. The guides give conservative application synchronization rules.
4. **Pipes:** `read_some()` and `write_some()` are blocking byte operations with partial transfers. Process provides no automatic two-stream collector, pipe cancellation or per-I/O deadline. An application must coordinate stdin, stdout and stderr and bound retained output.
5. **Windows argument parsing:** Vix quotes for the Microsoft CRT convention. A child with a different command-line parser can interpret boundaries differently. This is not direct compatibility with every Windows program.
6. **WASI Preview 2:** the API is buildable, but native child launch returns `unsupported_capability`. Device execution on Android and runtime behavior on macOS and Windows were not tested in this task. These need platform-specific qualification before extending runtime claims.
7. **Resource bounds:** there is no approved universal numeric limit for process count, pipe capacity, allocation or blocking time. No such bound was added to the public documentation.

These findings did not change Process implementation or broaden the Domain. Further provider and specification work belongs to a separate engineering task.
