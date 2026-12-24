# Vix Standard Errors documentation review — 2026-12-24

This is engineering evidence, not a normative specification or a user guide.

## Source and environment

- Published release catalogue and live GitHub `/repos/vixcpp/vix/releases/latest` response: latest stable `v3.0.2`, published 2026-12-18T03:37:17Z, `prerelease: false` at review time.
- Stable source tag dereferences to commit `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`. Development checkout: `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. `Error.hpp`, `ErrorIdentity.hpp`, `AllocationFailure.hpp` and `Result.hpp` have no content difference between that checkout and the stable tag. Vix source working tree was clean.
- Installed CLI: `vix 3.0.2` at `/home/softadastra/.local/share/vix/distributions/3.0.2/bin/vix`. Its installed `Error.hpp` and `ErrorIdentity.hpp` hashes match the stable source headers. Direct compiler probes used the matching source include tree.
- Test host: Linux x86-64, GCC 13.3.0, Clang 17.0.6, C++20. No macOS, Windows, Android or WASI execution was performed for this review.
- Public declarations and tests examined: `standard/include/vix/ErrorIdentity.hpp`, `Error.hpp`, `detail/AllocationFailure.hpp`, relevant `Result.hpp`, `standard/tests/error_test.cpp`, `error_exceptions_disabled.cpp`, `invalid_empty_error_domain.cpp`, `invalid_zero_error_code.cpp`, `standard_target_smoke_test.cpp`, domain error identity headers and the Standard API inventory.
- The public specifications index identifies the preserved Standard archive as historical source material rather than an automatically approved normative contract. No separately published normative Errors specification was found; this review used the release-matched headers and tests for the documented API.

## Reproducible commands

From `vix-site/`:

```console
$ npm run check:error-examples
Error examples: 9 complete programs executed with Vix 3.0.2, GCC 13 and Clang 17; 2 existing tests passed; 12 invalid compilations rejected; 2 allocation failures terminated
```

The checker extracts every `main.cpp` program and terminal block from the English Errors guides, requires byte-identical programs and transcripts in French, compiles each with GCC and Clang using `-std=c++20 -Wall -Wextra -Werror -pthread`, executes both binaries and runs `vix main.cpp`. A 60-second command timeout limits accidental hangs. It also builds and runs both existing Error tests, including the exceptions-disabled test, probes six invalid constructions with each compiler, tests numeric and embedded-NUL identity boundaries with both compilers, and injects two isolated allocation failures.

Additional checks executed:

| Check | Result |
| --- | --- |
| Existing `error_test.cpp`, GCC and Clang | Passed. |
| Existing `error_exceptions_disabled.cpp`, GCC and Clang | Passed with `-fno-exceptions`. |
| Nine documented programs, Vix CLI, GCC, Clang | Compiled, exited 0, outputs matched. |
| Six invalid identity/Error constructions, GCC and Clang | All twelve compilations rejected. |
| `-1`, `UINT32_MAX`, embedded NUL identity literal | Static assertions passed under both compilers. `-1` converted to `UINT32_MAX`; embedded NUL was retained. |
| Controlled `std::bad_alloc` in cause allocation and `with_context` vector growth | Both isolated processes entered the test terminate handler and exited 42. This verifies only those two controlled paths. |
| Optimized `-O2 -DNDEBUG` propagation and copy programs | Both exited 0 with the same output as the documented versions. |
| AddressSanitizer and UndefinedBehaviorSanitizer on existing Error test | Passed with leak detection disabled. LeakSanitizer could not run under the host's ptrace environment. |
| ThreadSanitizer on correctly synchronized documented thread program | Ran successfully once; this does not prove universal absence of races. |
| `sizeof` and `alignof` on this host | `ErrorIdentity`: 24/8, `Error`: 96/8, `Context`: 64/8 bytes. These are implementation measurements, not API or ABI promises. |

GCC 13 diagnostic excerpts recorded in the guide came from separate invalid probes: `static assertion failed: ErrorIdentity domain must not be empty.`, `call to non-‘constexpr’ function ‘void std::terminate()’`, and `use of deleted function ‘vix::ErrorIdentity::ErrorIdentity()’`. A nonconstant argument was also rejected. The exact formatting is compiler-dependent.

## Contract findings and limits

- `ErrorIdentity::define` checks nonempty literal size and the converted `std::uint32_t` code for nonzero. It does not validate a broader domain grammar or detect embedded NUL. Oversized integers can convert to a nonzero code; `4294967296ULL` converted to zero and failed constant evaluation in tested compilers.
- `Error::has_message()` tests whether the owned string is nonempty. It cannot distinguish omitted text from an explicitly empty string.
- `Error::Context` is an owned string pair. `contexts()` exposes an ordered sequence; duplicate keys and empty values were retained in an executed program.
- The lvalue `with_context` overload returns an enriched copy; the rvalue overload appends to a movable value. Both preserve identity and cause. Cause ownership is shared and immutable in the implementation; accessors return borrowed pointers/views.
- The two deterministic allocation injections confirmed termination for controlled `std::bad_alloc`. They do not establish a universal guarantee over caller argument construction or every possible exception. No recoverable out-of-memory `Error` was observed or claimed.
- No core API defect was confirmed. No Vix source, tag, published artifact, signed metadata or specification was modified.
- Browser inspection exposed a pre-existing syntax error in the site's generated early theme script: an extra quote after the dark-mode fallback prevented the script from parsing. The site generator now emits valid JavaScript, and `check-code-panels.mjs` parses the generated script to guard against recurrence. A French mobile guide and an English desktop reference were inspected in light mode after the correction; an English desktop guide was inspected in dark mode before it.

## Validation limits

- No execution on other operating systems or target SDKs; no cross-platform ABI conclusion.
- LeakSanitizer could not be qualified in this environment; the ASan/UBSan run with leak detection disabled passed.
- No arbitrary-depth cause-chain stress or exhaustive allocation-site injection was performed. Applications need their own diagnostic growth limits.
- The site build produced 1,498 pages. Internal links, redirects, code panels, publication inventory, the 162-identity Standard reference check and bilingual inventory passed. Twenty-six other available site checks passed when run after the global check stopped.
- `npm run check` remains blocked by a pre-existing TLS source link using annotated tag object `bcb5c5c453a1241ae8b1f558b215b81fe643ca05` instead of a commit in `check-source-links.mjs`. The separate `check-docs-version.mjs` is also blocked by `/docs/domains/tls/` lacking the version of older execution evidence. Neither TLS issue was introduced by the Errors changes. The new Error source links were verified against files at the stable commit.
- Live HTTP requests for the new Error, ErrorIdentity and AllocationFailure source URLs returned 200. Internal links and generated member anchors passed the site link check. This does not constitute a live audit of every external link elsewhere on the site.
- The global strict i18n gate was not claimed; the non-strict bilingual check passed with 749 English and 749 French pages, no missing or outdated translations. All 20 Errors routes were marked complete after content, code, link, metadata and representative browser review. Forty-two pre-existing TLS routes still carry pending final verification, so `npm run check:i18n` fails globally.
