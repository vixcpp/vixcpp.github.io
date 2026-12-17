# Release compatibility review template

Use this checklist for a future reviewed release. Record evidence and scope; remove inapplicable items with an explanation. Do not copy unverified assertions into public release notes.

- Candidate version, source revision, CLI and Engine pins, reviewer, review date.
- Changed, removed and deprecated public APIs, with reference routes.
- Previous and new observable behavior, with platform scope and regression evidence.
- Source compatibility and tested consumer builds.
- Binary/ABI qualification: host, compiler, standard library, build configuration and runtime. State “not verified” if no matching test exists.
- Toolchain commands, manifests, lockfiles, resolution and output changes.
- Host SDK, bundled target SDK and external toolchain changes.
- Host and target qualification, including runtime versus cross-compilation.
- Registry protocol and trust-format changes, if any.
- Applicable VEP and Standard revision, if one has been formally adopted.
- Migration actions, known unresolved issues and rollback boundaries.
- Links to updated API histories, conceptual documentation, release page and qualification records.

The reviewer approves claims only at the scope supported by evidence. A passed build is not a runtime or ABI qualification. Publication still follows the protected Vix release workflow.
