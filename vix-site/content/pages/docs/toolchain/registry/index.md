# Registry

The [official Registry](https://registry.vixcpp.com) distributes packages identified as `publisher/package`. The CLI acquires signed metadata and verifies downloaded package content against its authenticated identity. A project's lockfile preserves the selected package version and content information for repeatable builds and offline reuse.

A library author describes its exports in `vix.package.toml` and can publish with `vix publish`. Interactive publication can request browser authorization through the configured Registry. Noninteractive CI can use an appropriately scoped token; it must not wait for browser approval. Private Registry routes and direct Git dependencies remain supported.

Published package content is immutable. Deprecation warns while retaining availability; yanking excludes ordinary new selection while preserving qualified locked use; authenticated revocation rejects a version once the client has learned it. Offline execution cannot learn a new revocation without contacting the authority. The Registry website provides package discovery, publisher information, and publication guidance.
