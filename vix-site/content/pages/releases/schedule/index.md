# Release schedule

Vix plans one stable minor release about every four months. The windows below are targets, not publication commitments or promises that a particular feature will be included. A release moves only after its implementation and distribution pass the required qualification.

<!-- RELEASE_SCHEDULE -->

The Beta and Release Candidate dates have not been set for these targets. A Beta is normally planned three to four weeks before its stable target; a Release Candidate is normally planned seven to fourteen days before. Dates will appear in the table after maintainers approve and publish them. A calendar date alone never changes a release's phase.

## Release phases

| Phase | Meaning |
| --- | --- |
| Planned | A target window has been announced. Scope and dates can change. |
| In development | Selected work is being implemented and reviewed. |
| Alpha | An optional development build is available for early feedback; interfaces can still change. |
| Feature freeze | New feature scope is closed unless an explicit exception is approved. Unfinished work normally moves to a later cycle. |
| Beta | The intended feature set is available for broader testing. Beta normally begins three to four weeks before a stable target. |
| Release Candidate | The candidate is being qualified for regressions, packaging and release integrity. This phase normally begins seven to fourteen days before a stable target. |
| Released | The official signed stable release is public and its artifacts have been verified. |
| Postponed | A target window has moved. The table records the revised window and a public explanation. |

Alpha, Beta and Release Candidate builds are prereleases. They do not become stable merely because the planned date arrives. [Releases](/releases/) lists only versions actually published in the official catalog, and [Downloads](/downloads/) identifies the latest stable distribution.

## How scope is selected

Maintainers propose scope, review technical and compatibility impact, select work for the cycle, and integrate qualified changes. A [Vix Evolution Proposal](/engineering/evolution/vep-process/) can establish a semantic decision, but acceptance does not promise delivery in a particular version. A feature that misses the freeze normally moves to a later cycle; the rest of the release train can proceed. A serious qualification failure can postpone the whole publication.

After feature freeze, Beta and Release Candidate builds focus on regressions, compatibility, packaging and release integrity. Stable publication requires the applicable canonical CI, complete-host distribution and target SDK qualification, provenance attestations, SHA-256 checks, the protected release environment, a signed manifest and public artifact verification. [Downloads verification](/downloads/#release-verification) explains the published artifact checks. Passing development CI alone does not make a stable release or establish support for every platform configuration.

## Maintenance and exceptions

The project reserves a maintenance opportunity approximately every six to eight weeks when corrections justify a patch. An empty window does not require a release. A fix may be implemented and integrated before its candidate or publication date; those are separate events. Backports have their own review and qualification. See the [maintenance policy](/docs/project/maintenance/) for which minor series may be considered.

A confirmed security, data-integrity or similarly serious issue may justify qualification and publication outside the regular window. The decision depends on the demonstrated impact, affected versions, available correction and release evidence. An ordinary bug report does not automatically cause an emergency release. Maintainers announce changed scope or postponed targets through [News](/news/) and update this schedule. Critical corrections still pass the applicable release gates.

## Historical context

[Vix 3.0.0](/releases/v3.0.0/) was published on December 14, 2026. [Vix 3.0.1](/releases/v3.0.1/) followed on December 17 to address confirmed filesystem, runtime packaging, HTTPS closure and listener restart behavior. The recurring calendar was established afterward and did not govern that publication. [Vix 3.0.2](/releases/v3.0.2/) was published on December 18 as a CLI maintenance release for official Registry access.

Discuss proposed scope and timing in [GitHub Discussions](https://github.com/vixcpp/vix/discussions/categories/ideas). Specific release decisions are recorded in [release pages](/releases/) and [News](/news/).
