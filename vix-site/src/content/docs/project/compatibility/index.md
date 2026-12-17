# Compatibility policy

Compatibility has several dimensions. A release review must name the relevant dimension, the earlier version, the new version and the tested configuration. “Compatible” without that scope is not enough to decide whether an application can upgrade.

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>

| Dimension | What a review must check | Boundary |
| --- | --- | --- |
| Source | Existing documented C++ uses compile against the new SDK. | Compilation does not establish the same runtime result. |
| API | Public declarations and documented contracts remain available or have a documented replacement. | Private headers and accidental behavior are not public API commitments. |
| Behavior | Programs relying on documented outcomes retain them, except for disclosed corrections or changes. | A defect correction may reject an unsafe request; release notes must explain that difference. |
| Binary and ABI | Whether already-built objects can link and run with changed Vix libraries in a named host, compiler, standard library and build configuration. | Vix does not promise universal ABI stability. Rebuild with the matching SDK unless a release explicitly qualifies another combination. |
| Toolchain | Commands, options, manifests, lockfiles, package resolution and build outputs used by scripts and projects. | Internal cache paths and diagnostic prose are not stable interfaces unless documented as such. |
| SDK | Host components, installed libraries, bundled target SDKs and required external toolchains. | An included target SDK does not make its host archive executable on that target. |
| Platform | Operating-system versions, architecture, compiler, native runtime and target environment. | A CI result on one runner does not qualify every version of that platform. |
| Registry protocol | Package manifests, signed metadata, trust authorities and client/server interpretation. | A protocol or trust change needs its own migration and interoperability review; a website UI change is different. |
| Standard conformance | Which published normative revision the implementation satisfies. | The Standard revision is independent of the implementation version; none is finalized by this policy. |

Within a major series, a minor release is intended to preserve documented public contracts while adding compatible capabilities. A patch is intended to preserve those contracts while correcting established defects. A major release may require migration. These intentions are assessed per dimension; they do not imply that untested binaries or platforms are compatible.

A [Supported](/docs/statuses/#supported) capability has a stated product contract. [Experimental](/docs/statuses/#experimental) capability contracts can evolve; the automatic [`vix upgrade`](/docs/toolchain/commands/upgrade/) command is an example. [Tested](/docs/statuses/#tested) describes specified evidence, not a universal support promise. [Not verified](/docs/statuses/#not-verified) is different from [Unsupported](/docs/statuses/#unsupported).

## Review a release

Before a future release is called compatible, its reviewer records changed, removed and deprecated public interfaces; observable behavioral changes; compiler and host requirements; target SDK changes; native ABI limits; Toolchain and Registry protocol changes; migration actions; unresolved issues; relevant [API histories](/docs/reference/) and [VEP decisions](/engineering/evolution/vep-process/). Maintainers use a review template kept with the website source. Claims should cite source, focused regression tests and applicable distribution qualification. Passing compilation alone cannot establish behavioral or ABI compatibility.

The reviewed outcome belongs in the permanent [release page](/releases/) and affected references. A VEP may settle foundational semantics, but acceptance is separate from implementation and release qualification. See [version numbering](/docs/project/versioning/) and [maintenance](/docs/project/maintenance/) for the other policy boundaries.
