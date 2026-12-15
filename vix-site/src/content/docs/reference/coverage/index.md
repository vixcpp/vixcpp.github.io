# Documentation coverage inventory

This inventory maps the released public SDK headers, registered CLI commands and their help options, supported configuration files, and current diagnostic identities to maintained pages. It records the **depth** of each page. A linked guide does not claim to explain every overload, enum value, resource error, or host variant in its header.

The header list was taken from the public include trees of the released source. Command options were captured from the released CLI help. Diagnostic identities were checked against the released CLI catalog; their numeric assignments remain provisional pending owner review. The inventory baseline is the released source recorded below. The Standard and Files symbol references pin their own audited source revisions and list the tested installed CLI separately; use the headers shipped with a particular SDK when these revisions differ. The inventory must be updated with each implementation release.

## Remaining coverage work

The highest priority gap is a symbol-level reference for Process, Network, Concurrency, TLS, and HTTP: individual declarations, overloads, input ownership, concurrency and failure contracts, and platform-specific availability. Format guides need a field-by-field parser reconciliation. More CLI examples should be executed with their actual dependencies and compatible host toolchains. This page makes those limits visible rather than treating a concept guide as a completed API reference.
