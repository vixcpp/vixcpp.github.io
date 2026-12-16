# Design decisions

A design decision explains why one boundary or model was chosen. Its usefulness is in the trade-off, even when a later implementation changes the machinery behind it.

- [Commands should name work, not machinery](/engineering/decisions/cli-language/) explains why ordinary CLI verbs describe developer intentions.
- [Build state has an owner](/engineering/decisions/build-state/) connects safe cleaning with context isolation and incremental correctness.
- [Separating host tools from target SDKs](/engineering/decisions/distribution/) distinguishes installation, cross-compilation and runtime evidence.

The [Toolchain guide](/docs/toolchain/) defines current command behavior. [Specifications](/docs/specifications/) define published semantic requirements.
