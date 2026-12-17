# Maintenance and support

Vix maintains the **current stable minor series**. As of December 17, 2026, that is Vix 3.0, with [Vix 3.0.1](/releases/v3.0.1/) as its latest patch. Vix 3.0.0 remains an official published patch in that series. The [release history](/releases/) and historical downloads remain accessible independently of maintenance status.

When a successor minor series is published, the immediately preceding minor series may receive qualifying corrections for up to four months. This overlap is a target for serious security, data-integrity or similarly consequential defects, subject to evidence, engineering capacity and successful qualification. Vix does not promise that every report will receive a backport or that two series will always receive simultaneous patches. No more than two minor series are considered for active maintenance at once. There is no long-term-support designation or response-time service agreement.

A report is assessed by its reproducible conditions, impact, affected versions and available correction. Maintainers decide whether to fix the current series, backport to the preceding series, document a limitation or defer the change. Each backport is a separate source change and release candidate with its own regression, compatibility and distribution checks. A correction merged into a development branch is not a published patch.

For an issue that may need an urgent release, maintainers can schedule qualification outside the usual release calendar once that calendar is published. An ordinary maintenance window is only an opportunity, not a promise to publish. Neither an old version number nor the availability of its archive alone assigns a security or support status.

Maintenance decisions and changes to this policy are published through [News](/news/) or the relevant [release page](/releases/). The current maintained series is updated here when a new stable minor release is verified. Readers evaluating a particular application should also check [compatibility](/docs/project/compatibility/), its relevant API histories and the release’s actual qualification scope.
