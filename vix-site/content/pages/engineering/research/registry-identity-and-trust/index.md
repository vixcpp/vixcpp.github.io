# Registry identity, content and trust

The package architecture audit asked what makes an independently distributed Vix package identifiable and repeatable. A package name alone is insufficient: the Registry authority, publisher, package name and version together distinguish a release. A lockfile then records the selected release and content identity for a consuming project. These records support repeatable acquisition only under the trust and availability conditions of the configured authority.

## Distinct boundaries

Package publication and package consumption are separate operations. A publication command can report that an endpoint accepted a submission without independently proving that readers can discover and install it. The historical protocol reconstruction calls this out explicitly. It also separates the logical Registry ID from an endpoint URL: a location is a way to reach an authority, while the ID participates in package identity.

Content hashing establishes that acquired bytes match an expected digest. It does not by itself establish that the expected digest came from the correct authority. Signed metadata and configured trust keys address a different question: whether the selected version and content identity were asserted by a trusted authority. Freshness, namespace authorization and recovery after authority compromise remain separate policy concerns. A lockfile's exact guarantees therefore depend on its recorded fields and the current resolver's verification path.

The source audit found partial Registry independence and marked the protocol reconstruction **unfrozen** for independent interoperability. These observations are not a promise that any third-party Registry implementation will work. They also do not make the official Registry the only possible authority. See the [current package-management documentation](/docs/toolchain/dependencies/) for supported commands and configuration.

## Provenance

The source documents are `registry/VIX_PACKAGES_ARCHITECTURE_AUDIT.md` and `registry/VIX_REGISTRY_PROTOCOL_V1.md`, together with package-management engineering records. The former records a bounded architecture audit; the latter describes an implementation-derived wire protocol with explicit underspecified areas. Neither should be mistaken for a finalized open interoperability standard.

At the audited CLI revision, [RegistryAuthority.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryAuthority.cpp) handles authority metadata and [PackagePublication.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp) handles submission.
