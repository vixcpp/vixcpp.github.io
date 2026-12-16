# Research

Research records questions, alternatives and evidence gathered before a public contract is fixed. It can explain a design even when an early proposal was rejected or changed. The current [Standard](/docs/standard/) and [API reference](/docs/reference/standard/) remain the authority for application code.

## Standard facilities

- [Finding a common programming model](/engineering/research/standard-model/) traces the semantic foundation behind ownership, completion and capabilities.
- [How Print reached the Standard](/engineering/research/print/) follows output formatting, failure reporting and synchronization from the private experiment to the public interface.
- [Designing Input around observable outcomes](/engineering/research/input/) traces the distinction between lines, tokens, end of input and conversion failure.
- [Why Args is a borrowed view](/engineering/research/args/) explains the argument lifetime and allocation decisions.

## System architecture

- [Diagnostic evidence and identity](/engineering/research/diagnostics/) explains why raw compiler, linker and runtime evidence cannot always be reduced to a single invented diagnosis.
- [Registry identity and trust boundaries](/engineering/research/registry-identity-and-trust/) examines package identity, configured authorities and the limits of an implementation-derived protocol draft.
- [TLS and HTTP qualification boundaries](/engineering/qualification/tls-http/) describes the separation between protocol parsing, transport progress and authenticated communication.
- [Measuring the complete development loop](/engineering/research/development-latency/) explains the benchmark boundary and why historical timings are not current release claims.

These articles are editorial syntheses of historical work. They identify the source stage they discuss and link to current documentation for supported behavior. Measurements in private experiments are not presented as current release benchmarks.
