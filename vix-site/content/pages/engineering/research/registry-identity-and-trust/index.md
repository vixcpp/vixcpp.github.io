# Package identity is more than a name

Independent package distribution needs an identity that survives changes in download location. A package name and version are not enough when several authorities or publishers may use the same name. Vix's package model includes the Registry identity, publisher, package name and selected version. The endpoint URL tells a client where to contact an authority; it is not a substitute for the logical package identity.

The separation matters during resolution. A project asks for a package under a particular authority. The resolver chooses a release, records an exact version and content identity in a lock, and later acquisition checks the downloaded bytes against that identity. If the authority changes while a lock still names the same package string, that is a trust decision, not merely a new mirror address.

## Three different checks

| Question | Relevant evidence |
| --- | --- |
| Are these the bytes selected by the lock? | Content digest verified against the acquired object. |
| Who asserted that this release and digest belong together? | Authenticated authority metadata under a configured trust key. |
| Is the assertion recent enough for this policy? | Snapshot sequence and freshness information, with application or client policy. |

A digest detects byte changes relative to an expected digest. It cannot authenticate the origin of that expected value. A signature authenticates an assertion under a trusted key; it does not by itself decide which publisher may own a namespace or whether an old but valid signed snapshot is still acceptable. Rollback checks help after a client has observed a newer state, while first contact has a different freshness boundary. These properties should not be described collectively as “the lockfile is secure.”

Publication has its own state transitions. Preparing and hashing a source tree, submitting it to an endpoint, receiving acceptance, indexing the release, and allowing a consumer to retrieve its content are distinct events. A successful submission response does not prove that the package is already discoverable or installable. The current command and resolver behavior belong to [package-management documentation](/docs/toolchain/dependencies/); this article explains why those steps remain separate.

In the current CLI source, [authority routing](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/RegistryAuthority.cpp) and [publication handling](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackagePublication.cpp) are separate implementation boundaries. The current system has not established a complete, independently specified third-party Registry interoperability contract. An application also remains responsible for evaluating the packages it chooses to execute or link; package integrity does not prove source code safety.
