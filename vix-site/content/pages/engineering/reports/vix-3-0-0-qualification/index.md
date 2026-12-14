# Vix.cpp 3.0.0 release qualification

**Report ID:** VIX-TR-2026-001. **Published:** 2026-12-14. **Revision:** 1. **Status:** Release qualification record, not a normative specification.

The released source tree is commit [`fa7bbb0153c202f32dbd1630473c537d0ac762c8`](https://github.com/vixcpp/vix/commit/fa7bbb0153c202f32dbd1630473c537d0ac762c8), identified by tag [`v3.0.0`](https://github.com/vixcpp/vix/releases/tag/v3.0.0). The tagged [release workflow](https://github.com/vixcpp/vix/actions/runs/49205003335) completed its 28 qualification jobs and its protected signed-publication job successfully. The GitHub Release was published at 2026-12-14 04:15:55 UTC as a stable, non-draft release. This report records that event; it does not imply that every API was exercised on every platform.

## Published distribution

The release contains one Linux x86-64 GNU host archive and three separate target SDK archives for Android arm64-v8a API 21, Android x86-64 API 21, and WASI Preview 2. The Release contains 15 assets in total, including the signed manifest and signature, checksums, a managed installer archive, build identity, and runtime dependency reports. The current [Downloads catalog](/downloads/) obtains artifact names, exact sizes, publication dates, notes, and direct download URLs from the GitHub Releases API; it verifies the current signed manifest before listing distributions as installable.

The Linux host archive was downloaded to an isolated directory, checked against the GitHub API's asset size and SHA-256 digest and the signed release manifest, extracted, and invoked. Its CLI reported `vix 3.0.0`. A standalone Release executable was compiled and run from the extracted distribution. The `SHA256SUMS` and target SDK checksum files also matched their downloaded archives. The archive was exercised in the workflow's fresh-directory installation and consumption check. These checks establish the observed release artifact's identity and an initial functional path; they do not make the resulting binaries universally portable.

## Scope and limitations

The qualification matrix includes source and SDK checks on additional systems, but the 3.0.0 Release publishes no macOS or Windows host archive. A target SDK is a cross-compilation input and does not contain a host CLI or the platform compiler. The CI job names containing “Experimental Network/TLS/HTTP” are historical workflow labels; HTTP and TLS are official integrated Domains. Those jobs' success should be read as the particular exercised contract, not as a general production-readiness statement for every protocol capability or deployment environment.

The public documentation was reconciled with the released headers and CLI help where stated in its [coverage inventory](/docs/reference/coverage/). Symbol-level reference and broader host-specific application qualification remain separate work. No official comparative performance result is asserted here; see [Benchmarks](/engineering/benchmarks/) for the reproducibility policy.
