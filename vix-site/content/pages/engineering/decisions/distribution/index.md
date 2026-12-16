# Release artifacts and target SDKs

The distribution records distinguish a host distribution from a target SDK. A host archive contains the executable and resources needed to run Vix on a particular host. A target SDK supplies Vix headers and libraries for cross-compilation to a different target; it does not supply a host CLI or the target's compiler. Treating these as different artifacts prevents a successful cross-build from being mistaken for a runtime qualification on a device.

## Artifact identity

Release design work connected each artifact to a version, target, component identity and integrity evidence. A client that verifies a signed manifest and exact digest can check that an archive matches the published release identity. This does not prove that the program will run on every machine with a similar architecture. Runtime libraries, operating-system versions and target toolchains still matter. Installing two distinct target/version components in separate prefixes avoids silently replacing a working SDK with unrelated bytes.

The archived distribution documents describe a developing release process. Some were written while target SDKs were candidates rather than public assets. The [Vix 3.0.0 qualification record](/engineering/reports/vix-3-0-0-qualification/) identifies what was actually released and checked at that revision. The current [Downloads](/downloads/) and [installation guide](/docs/installation/) are the user-facing sources for available artifacts and installation instructions.

Sources: `distribution/host-installation.md`, `distribution/target-sdks.md`, `distribution/release-artifact-verification.md` and `distribution/release-process.md`. Their instructions are historical engineering evidence where they differ from a later signed release.

The audited [release qualification workflow](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/.github/workflows/release-qualification.yml) and [publication contract check](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/tests/release_publication_contract.py) show the source-level artifact gates at that revision.
