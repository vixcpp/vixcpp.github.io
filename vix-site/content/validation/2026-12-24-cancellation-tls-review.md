# Cancellation and TLS documentation review — 2026-12-24

## Scope and sources

- Documentation source: the site worktree `docs/cancellation-tls-302` based on `bb9e9f9`.
- Stable Vix source: annotated tag `v3.0.2`, dereferenced commit `aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0`.
- The current Vix `next` checkout has no diff from that tag in `standard/include/vix/Cancellation.hpp`, its cancellation tests, or the TLS public, implementation and private test files used here. The TLS CMake test build used a fresh `git archive v3.0.2` snapshot in `/tmp`.
- Read the public Cancellation and TLS headers, relevant implementation and tests, the SDK and site inventories, and `DOCUMENTATION.md`. No Vix core, specification or API reference file was changed.

## Environment

| Item | Observed value |
| --- | --- |
| Host | Linux x86-64 GNU |
| Vix CLI | `vix 3.0.2` |
| GCC | 13.3.0 |
| Clang | 17.0.6 |
| OpenSSL utility used for fixture generation | 1.1.1w |
| OpenSSL linked by Vix TLS SDK and private CMake test | 3.5.9, verified by CMake discovery and the distributed `libcrypto.so.3` version string |
| CMake | 3.28.3 |

The OpenSSL utility and linked TLS provider are distinct installations. The local test CA and private keys were generated in a disposable `/tmp` fixture and were never added to system trust or to this repository.

## Reproduction commands

These commands use the same local source checkout and SDK paths as this review. Build output, private keys and executables belong in disposable `/tmp` directories. The [TLS getting-started chapter](../../src/content/docs/domains/tls/getting-started.md) contains the exact fixture files, OpenSSL generation commands and two-process invocation.

```bash
g++ -std=c++20 -pthread -I ~/vixcpp/vix/standard/include \
    ~/vixcpp/vix/standard/tests/cancellation_test.cpp -o /tmp/vix-cancel-test
timeout 20 /tmp/vix-cancel-test

mkdir -p /tmp/vix-src-302
git -C ~/vixcpp/vix archive v3.0.2 | tar -x -C /tmp/vix-src-302
cmake -S /tmp/vix-src-302 -B /tmp/vix-tls-private-build \
    -DCMAKE_BUILD_TYPE=Debug -DVIX_BUILD_TESTS=ON \
    -DVIX_BUILD_TLS_I0B_TESTS=ON -DVIX_BUILD_EXAMPLES=OFF \
    -DVIX_ENABLE_INSTALL=OFF \
    -DOPENSSL_ROOT_DIR=~/.local/share/vix/distributions/3.0.2
cmake --build /tmp/vix-tls-private-build --target \
    vix_tls_i0b_private_driver_test vix_tls_i0b_memory_qualification -j 4
ctest --test-dir /tmp/vix-tls-private-build \
    -R '^vix_tls_i0b_(private_driver_test|memory_qualification)$' \
    --output-on-failure --timeout 90
```

The source archive is necessary here because the root CMake project writes a compile-commands copy into its source tree; the review did not write into the Vix core checkout. The untrusted-root and expired-certificate cases used temporary copies of the documented fixture with a separately generated root or a leaf signed with `-days -1`, then restored the original file bytes.

## Cancellation qualification

The existing `standard/tests/cancellation_test.cpp` compiled and passed with GCC 13 in C++20 Debug and Release modes and with Clang 17 in C++20 Debug mode. The test exercises shared request state, late registration, callback removal, reentrancy, cross-callback reset, concurrent request/registration and teardown waiting. Its source and the public header match the stable tag.

The test also passed with GCC AddressSanitizer and UndefinedBehaviorSanitizer after setting `ASAN_OPTIONS=detect_leaks=0`; LeakSanitizer could not initialize under this execution environment's ptrace restrictions. It passed with GCC ThreadSanitizer. `cancellation_exceptions_disabled.cpp` compiled and ran with `-fno-exceptions`. The isolated `cancellation_fault_test.cpp` returned its expected code 42 after a callback exception invoked the test's terminate handler. That 42 is a test convention, not a Vix diagnostic or promised process exit code.

An additional isolated child process passed an empty `std::function<void()>` to `on_cancel()` on a default token. It reached the installed terminate handler and exited with the probe's code 42. This confirms that the empty-callback precondition is checked even before the empty-token path; the process code itself is not part of the public API.

Four complete Cancellation programs (two pre-existing and two added) compiled with GCC 13 using `-std=c++20 -Wall -Wextra -Werror -pthread`. The two new programs were executed with Vix 3.0.2; after the initial compilation, the observed warm-cache transcripts were:

```console
$ vix main.cpp
false true false true
```

```console
$ vix main.cpp
true 1
```

The existing programs retain their recorded execution evidence. `standard-examples.json` now records the two new code and transcript hashes, bringing the site-wide inventory to 48 complete Standard examples.

## TLS qualification

The bilingual TLS guides and all existing reference pages were inspected against the stable public headers and implementation. The site checker accounts for 57 TLS public identities in 23 English reference pages, including six public types, two enums and eleven domain error identities. It excludes private driver and channel classes. The getting-started fixture was reconstructed verbatim from the documentation, compiled with `vix build --quiet`, and run as two loopback processes with bounded waits. Observed results:

| Scenario | Sender | Receiver | Interpretation |
| --- | --- | --- | --- |
| Local CA trusted, expected DNS identity | Exit 0; `sender received: ack` | Exit 0; `receiver received: sample` | Authenticated client handshake and fixed-size messages completed. |
| Wrong expected DNS identity | Exit 9; `handshake rejected: peer identity mismatch` | Exit 9; backend handshake failure | No application message was sent by the sender. |
| Separately generated CA as the client's sole trust file | Exit 9; `handshake rejected: authentication failed` | Exit 9; backend handshake failure | Untrusted chain rejected. |
| Certificate signed by the trusted CA but expired | Exit 9; `handshake rejected: authentication failed` | Exit 9; backend handshake failure | Expired leaf rejected. |

The test harness replaced credential files only in its isolated fixture and restored them afterward. The expired leaf was first confirmed with `openssl x509 -noout -dates` and rejected by `openssl verify`; TLS still performed its own handshake check. All runs used the example's five-second operation deadlines plus an outer twelve-second process timeout. The example receives at most two plaintext bytes per call, forcing partial reads for the `sample` message.

A separate SDK-linked executable checked five invalid local configurations: missing expected identity, private-only trust without a CA file, missing CA file, reversed TLS version bounds and missing server credential paths. Each returned `invalid_configuration` in the observed run. It is a qualification probe, not a new published example.

The stable source snapshot was configured with `VIX_BUILD_TESTS=ON`, `VIX_BUILD_TLS_I0B_TESTS=ON`, `VIX_BUILD_EXAMPLES=OFF` and the Vix 3.0.2 OpenSSL root. `vix_tls_i0b_private_driver_test` built and passed. Its source covers authenticated and rejected handshakes, unsupported trust/identity inputs, version bounds, expired/not-yet-valid and wrong-purpose certificates, mismatched certificate/key, missing SAN/CN fallback, wildcard rules, full-duplex streams, operation retirement, graceful shutdown, truncation, and shutdown interruption/deadlines. The CTest result is a functional and lifecycle qualification on this host; it is not an independent cryptographic audit.

`vix_tls_i0b_memory_qualification` also built and passed (2.14 seconds under CTest). The private driver test took 3.06 seconds. These durations describe this run only and are not performance guarantees.

The private driver test passed three more consecutive runs with `ctest --repeat until-fail:3`, covering scheduling-sensitive paths again without an observed failure.

## Site validation

- `npm run build`: passed; 1,244 generated pages.
- `npm run check`: passed after rebuilding and matching the English/French code fences. It covers internal links, source links, publication inventories, API coverage, old redirects, search and localization.
- TLS reference checker: 57 public identities and 23 English reference pages passed.
- Standard reference checker: 162 public identities and 48 complete examples passed.
- The three Cancellation public reference pages were deepened without changing their declarations, anchors or routes. Their English and French source fingerprints were reviewed together with the conceptual page.
- English/French Cancellation code fences and the edited TLS chapter code fences are identical where the checker requires exact parity. New explicit anchor IDs exist in both languages.
- The generated English Cancellation page rendered in headless Chromium. A direct `#callbacks` navigation was measured through Chromium DevTools: the heading was 87.8 CSS pixels below the viewport top and the sidebar highlighted that section. A direct French TLS anchor also positioned its heading 87.5 CSS pixels below the top **with JavaScript disabled**. Static HTML checks confirmed the new anchors in both languages. Chromium's one-shot command-line screenshot of a direct fragment was blank; a DevTools screenshot after the page settled displayed the expected section. This is a capture-timing limitation of the one-shot check, not evidence of a blank document.
- `git diff --check`: passed.

The i18n inventory still reports three pre-existing outdated translations in Completion API references; none belongs to Cancellation or TLS. `npm run check` accepts those statuses. No documentation content outside the two requested families was rewritten.

## Limits and remaining checks

- Execution qualification was performed only on Linux x86-64 GNU. macOS, Windows, Android and WASI behavior was not executed here. The published platform table retains its separately scoped qualification claims.
- This review did not reproduce every negative TLS condition in the private suite as an independent external process. Direct-fragment positioning was checked in headless Chromium at a desktop viewport; mobile, Firefox, Safari and physical-device behavior were not qualified.
- `npm run check` validated internal routes, anchors, source objects and its configured external-link allowlists. It did not perform a live availability probe of every external RFC, OpenSSL or GitHub URL.
- LeakSanitizer was unavailable under the local ptrace restrictions; AddressSanitizer and UndefinedBehaviorSanitizer were run with leak detection disabled.
- No TLS or Cancellation core defect was confirmed by these tests. No certification, global memory bound, hard deadline, universal safe retry or complete security qualification is inferred.
