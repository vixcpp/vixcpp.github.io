# Dependencies and lockfiles

Git and Registry are acquisition sources within one dependency graph. `vix add publisher/package` asks a configured Registry for a package; `vix add https://example.org/repository.git` adds a Git source. A project can combine both, and target relationships remain explicit when several exports or targets make automatic association ambiguous.

`vix.lock` records the selected identities, revisions, and integrity information. `vix install` uses locked selections; an explicit online install can refresh authenticated Registry lifecycle state without implicitly changing versions. `vix install --offline` reuses verified cached content and authenticated knowledge already acquired. An offline client cannot discover a revocation it has never received.

`vix update` deliberately resolves newer compatible versions or commits. `vix remove` removes a root requirement and its target use while retaining still-reachable locked dependencies. These operations have different meanings: CI that intends reproducibility should install locked content rather than update it. A network, signature, or content verification failure must not be treated as a successful resolution.
