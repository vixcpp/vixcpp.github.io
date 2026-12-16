# What the Vix 3.0.0 release qualified

Vix 3.0.0 is [a C++ programming platform for native software development](/docs/). A release artifact must be identified by its contents and publication record, not only by a version string. The 3.0.0 publication illustrates why: an initial Linux-only distribution was replaced by a corrected five-host distribution under the same software version.

## Two publication sequences

The initial publication on 2026-12-14 used [source commit `fa7bbb0`](https://github.com/vixcpp/vix/commit/fa7bbb0153c202f32dbd1630473c537d0ac762c8), signed manifest sequence 192, and a Linux x86-64 GNU host archive. Its recorded qualification included release jobs and a local download, digest, signature, extraction and standalone program check for that archive. Those results apply to the initial artifact, not to the later complete distribution.

The corrected publication on 2026-12-14 used [source commit `53e3ca9`](https://github.com/vixcpp/vix/commit/53e3ca96b8f89355fa272e1c937568025de93f05) and signed manifest sequence 193. The [current GitHub release](https://github.com/vixcpp/vix/releases/tag/v3.0.0) names five complete native host archives: Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel and macOS Apple Silicon. Each archive includes its matching native SDK and bundled Android ARM64 API 21, Android x86-64 API 21 and WASI Preview 2 target SDK directories. Those target SDKs are not separate current-release downloads. The replacement Linux x86-64 archive has an `-r2` filename.

A signed manifest and independently trusted public key can establish that downloaded bytes match the intended release entry. They do not establish that an archive will execute on every machine with a similar architecture or that every Domain operation is qualified on each target. The [Downloads catalog](/downloads/) and [verification instructions](/docs/installation/verification/) identify the active artifacts and procedure.

## What the qualification covers

The recorded release checks include native archive extraction and relocation on corresponding CI runners. Target SDK cross-compilation was exercised from the Linux x86-64 complete archive. Equivalent cross-builds from the other four hosts, Android device execution, macOS notarization and every operating-system version were outside that evidence. Independent execution of every final archive is not established by this report.

The [platform documentation](/docs/platforms/) and each Domain's platform chapter give narrower capability statements. A successful build or signed archive is one part of release evidence; it is not a performance benchmark or an independent security certification.
