# Version numbering

Vix software releases use `MAJOR.MINOR.PATCH`, such as `3.0.0`, `3.0.1`, `3.1.0` and `4.0.0`. The number describes the intended scope of change. It does not prove that a release contains no defects or that an existing binary can load a newer library.

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>

| Part | Intended change | Required review |
| --- | --- | --- |
| Major | May deliberately change public interfaces or semantics in ways that require application changes. | Identify affected contracts, migration steps and qualification before publication. |
| Minor | Adds capabilities or compatible improvements within the current major version. | Check each [compatibility dimension](/docs/project/compatibility/); describe exceptions and migration needs. |
| Patch | Corrects behavior or makes compatible maintenance improvements, including reliability, security, tooling and documentation. | Explain observable corrections and their limits. Do not silently introduce unrelated breaking public features. |

A corrective patch can change behavior when the earlier behavior violated a documented contract. For example, [Vix 3.0.1](/releases/v3.0.1/) refuses a same-object replacement copy that Vix 3.0.0 could execute unsafely. The release record and [API version history](/docs/reference/files/functions/copy_file/#version-history) identify the condition. Such a correction is not a promise of universal behavioral or binary compatibility.

Prerelease labels identify software intended for evaluation before a stable publication. Alpha may change substantially. Beta and Release Candidate have progressively narrower intended change scopes under the release schedule once that calendar is published. A prerelease is not the latest stable release merely because its version sorts higher. A planned version is not a published release.

The **Vix implementation version** identifies a distribution containing a particular CLI, Engine, Standard and Domains. A future **Vix Standard revision** would identify normative programming-model requirements separately. No finalized Standard version is declared here. More than one implementation release could conform to the same Standard revision, but conformance must be established by the applicable specification and evidence.

See [maintenance](/docs/project/maintenance/) for maintained series and [release history](/releases/) for exact published versions. An older patch remains a historical publication when a newer one appears.
