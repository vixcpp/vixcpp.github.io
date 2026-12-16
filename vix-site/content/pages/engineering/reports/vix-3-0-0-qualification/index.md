# Vix.cpp 3.0.0 release qualification

**Report ID:** VIX-TR-2026-001. **First published:** 2026-12-14. **Revised:** 2026-12-16. **Status:** Release qualification record, not a normative specification.

Vix 3.0.0 had an initial Linux-only publication and a corrected complete distribution under the same software version. This distinction matters for artifact verification: the original archive, signed manifest and source tag do not identify the current five-host publication. Use the [current Downloads catalog](/downloads/) and its [verification instructions](/docs/installation/verification/) for installation. [GitHub's current release description](https://github.com/vixcpp/vix/releases/tag/v3.0.0) identifies the corrected publication and the platforms it covers.

## Initial publication, retained as history

The first event on 2026-12-14 used source commit [`fa7bbb0153c202f32dbd1630473c537d0ac762c8`](https://github.com/vixcpp/vix/commit/fa7bbb0153c202f32dbd1630473c537d0ac762c8) and a Linux x86-64 GNU host archive. Its release workflow recorded 28 qualification jobs and signed publication. A separate local qualification record downloaded that archive, compared its size and SHA-256 digest with published evidence, verified the signed manifest, extracted it and ran a standalone Release program. These checks established an observed initial artifact path, not all-platform qualification.

That initial publication was superseded later on 2026-12-14. The original manifest sequence was 192. The historical source and verification evidence remain in the [release history at a pinned source revision](https://github.com/vixcpp/vix/tree/0495c068097356a360ceb19d80aab8733117845b/.github/release-history/v3.0.0-initial); they are not the active distribution catalog.

## Corrected complete distribution

The corrected signed manifest has sequence 193 and names five complete native host archives: Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel and macOS Apple Silicon. Each complete host archive contains the matching native SDK and separately built Android ARM64 API 21, Android x86-64 API 21 and WASI Preview 2 target SDK directories. The target SDKs are bundled inside those archives, not independent current-release downloads. The Linux x86-64 replacement filename ends in `-r2`.

The website's stored release catalog contains the manifest and signature, and its build check verifies their identity and agreement with the listed assets. GitHub's release page reports the corrected publication at 2026-12-14 23:23 UTC and identifies source commit [`53e3ca96b8f89355fa272e1c937568025de93f05`](https://github.com/vixcpp/vix/commit/53e3ca96b8f89355fa272e1c937568025de93f05). That commit is an ancestor of the later local source revision used to audit the wider documentation. The five binary archives were not independently downloaded or executed again in this website revision.

## Qualification boundary

The release's recorded native archive checks cover extraction and relocation on the corresponding CI runners. Target SDK cross-compilation was exercised from the Linux x86-64 complete archive. Equivalent cross-compilation runs from the other four hosts, Android device execution, macOS notarization and behavior on every supported operating-system version remain outside that evidence. An archive's successful qualification does not establish that every Domain operation works on every target or workload.

The signed manifest checks artifact identity when its public key is independently trusted. They do not replace validation of an application's own dependencies, operating-system facilities or security policy. The [platform documentation](/docs/platforms/) and individual Domain chapters describe narrower capability boundaries. No comparative performance result or independent security certification is asserted by this report.
