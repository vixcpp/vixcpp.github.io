# Release planning and schedule

Vix releases follow defined technical objectives, review and qualification. Dates appear here only when maintainers announce them. A target date does not advance a release phase or guarantee publication.

## Current stable release

<!-- CURRENT_STABLE_RELEASE -->

Read the [release history](/releases/) for previous versions or [Downloads](/downloads/) for the current signed distributions.

## What versions are planned?

<!-- RELEASE_SCHEDULE -->

Only versions with a maintained public planning record appear here. A target without an approved date is shown as “Not announced.”

## How does a release progress?

| Phase | Meaning |
| --- | --- |
| Planned | Maintainers have recorded a proposed version and objectives. A date is optional. |
| In development | Selected work is being implemented and reviewed. |
| Alpha | An optional development build is available for early feedback. Interfaces may still change. |
| Feature freeze | New feature scope is closed unless maintainers approve an exception. Unfinished work may move to another release. |
| Beta | The intended feature set is available for broader testing. |
| Release Candidate | A candidate is being checked for regressions, packaging and release integrity. |
| Released | The official signed stable release is public and its artifacts have been verified. |
| Postponed | A previously announced target has changed. The planning record explains the change. |

Alpha, Beta and Release Candidate builds are prereleases. They do not become stable when a date arrives. [Releases](/releases/) records published versions, and [Downloads](/downloads/) identifies the latest stable distribution.

## What determines the scope?

Maintainers select technical objectives according to project priorities, dependencies, compatibility and available evidence. A [Vix Evolution Proposal](/engineering/evolution/vep-process/) can record a technical decision without promising delivery in a particular version or on a particular date. Incomplete work may move to a later release. A qualification failure may delay publication.

Development integration, release qualification and public publication are separate events. Maintainers announce material changes to public plans through [News](/news/) and update this page.

## When are maintenance releases published?

Maintenance patches are published when validated corrections justify a release and the applicable qualification checks pass. There is no fixed patch interval or mandatory waiting period. A correction can be developed promptly without being published on the same day. See the [maintenance policy](/docs/project/maintenance/) for how minor series are considered.

[Vix 3.0.1](/releases/v3.0.1/) was published on December 17, 2026 for verified safety and reliability corrections. [Vix 3.0.2](/releases/v3.0.2/) followed on December 18 for CLI corrections affecting official Registry access. These are historical publications, not a recurring patch schedule.

## What is required before a stable release?

The applicable release workflow requires CI and regression testing, complete-host archive and target SDK qualification, provenance attestations, SHA-256 checks, a protected publication environment, a signed release manifest and public artifact verification. [Download verification](/downloads/#release-verification) explains the published integrity checks. Passing a development test alone does not publish a stable release or establish support for every platform configuration.

Discuss proposed scope and timing in [GitHub Discussions](https://github.com/vixcpp/vix/discussions/categories/ideas). Actual publication decisions are recorded in [release pages](/releases/) and [News](/news/).
