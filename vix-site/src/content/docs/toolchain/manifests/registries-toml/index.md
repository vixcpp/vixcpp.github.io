# `registries.toml`

The CLI reads Registry routing and trust configuration from `$XDG_CONFIG_HOME/vix/registries.toml`, or `$HOME/.config/vix/registries.toml` when `XDG_CONFIG_HOME` is unset. `VIX_REGISTRY_CONFIG` overrides that path. This is user configuration for package acquisition, separate from project requirements and the generated lockfile. The format-1 root accepts only `format`, `registry`, `trusted-key`, and `recovery-key`.

Each `[[registry]]` entry requires a logical `id`, an `authority-id`, and a nonempty `locations` array. Each location is a supported HTTPS or local `file:` metadata base. The authority ID connects routing to the keys used to authenticate metadata; a mirror is not independently trusted merely because it serves the same bytes. Duplicate or ambiguous routes are rejected.

Each `[[trusted-key]]` entry requires `authority-id`, `key-id`, `algorithm = "ed25519"`, and a 64-character lowercase hexadecimal `public-key`. Each `[[recovery-key]]` entry requires `authority-id`, `algorithm = "ed25519"`, and its own public key in the same encoding. A recovery key is independently pinned authority for authorized signing-key transitions; the currently active signing key cannot authorize its own replacement. Configure real keys obtained through an authenticated operator channel. Never copy example or test keys into production trust.

An absent file can leave built-in routing available, but no endpoint is entitled to bypass signature verification. A malformed file fails rather than silently dropping a trust anchor. The CLI also persists authenticated lifecycle and trust state; removing a local object or switching offline does not erase a previously authenticated terminal revocation. See the [Registry guide](/docs/toolchain/registry/) for the trust and freshness policy.

For the official Registry, obtain the Ed25519 public key or recovery public key and its identity through an independently authenticated operator channel. Verify that identity before placing it in this user-level file. The Registry endpoint itself cannot establish the trustworthiness of a key that has not yet been pinned. The website does not publish a key value or fingerprint here because an unverified value would create a false trust anchor. The built-in official route still requires explicit verified trust material.

TLS certificate verification is a separate connection check against the host's CA trust configuration. A valid certificate does not replace signed metadata verification, and an Ed25519 key does not repair a broken TLS certificate chain. On OpenSSL-backed systems, `SSL_CERT_FILE` may change the default CA bundle used by the transport; it is neither a field of this manifest nor a general requirement for official Registry use. Do not disable either verification layer to resolve a configuration error.

| Table | Required fields | Purpose |
| --- | --- | --- |
| Root | `format = 1` | Selects the configuration grammar. |
| `[[registry]]` | `id`, `authority-id`, `locations` | Routes one logical Registry to one signing authority and one or more locations. |
| `[[trusted-key]]` | `authority-id`, `key-id`, `algorithm`, `public-key` | Pins an Ed25519 metadata signing key. |
| `[[recovery-key]]` | `authority-id`, `algorithm`, `public-key` | Pins an independent Ed25519 recovery authority. |

All table names and fields above are literal. The key values are public keys; private signing or recovery material must never be placed in this client file. A route is not a trust anchor by itself.

## Field path lookup

| Field path | Value | Contract |
| --- | --- | --- |
| <a id="field-format"></a>[`format`](#field-format) | integer | Required routing and trust grammar version `1`. |
| <a id="field-recovery-key-algorithm"></a>[`recovery-key.algorithm`](#field-recovery-key-algorithm) | `ed25519` | Required recovery signature algorithm. |
| <a id="field-recovery-key-authority-id"></a>[`recovery-key.authority-id`](#field-recovery-key-authority-id) | string | Authority whose signing-key transitions this independent key may authorize. |
| <a id="field-recovery-key-public-key"></a>[`recovery-key.public-key`](#field-recovery-key-public-key) | 64 lowercase hexadecimal characters | Pinned public recovery key; private key material belongs elsewhere. |
| <a id="field-registry-authority-id"></a>[`registry.authority-id`](#field-registry-authority-id) | string | Signing authority that must authenticate this route’s metadata. |
| <a id="field-registry-id"></a>[`registry.id`](#field-registry-id) | string | Unique logical Registry identity used by package requirements. |
| <a id="field-registry-locations"></a>[`registry.locations`](#field-registry-locations) | nonempty array of strings | HTTPS or local `file:` metadata bases in route order. |
| <a id="field-trusted-key-algorithm"></a>[`trusted-key.algorithm`](#field-trusted-key-algorithm) | `ed25519` | Required metadata signing algorithm. |
| <a id="field-trusted-key-authority-id"></a>[`trusted-key.authority-id`](#field-trusted-key-authority-id) | string | Authority to which this signing key belongs. |
| <a id="field-trusted-key-key-id"></a>[`trusted-key.key-id`](#field-trusted-key-key-id) | string | Signing-key identity used by authenticated metadata. |
| <a id="field-trusted-key-public-key"></a>[`trusted-key.public-key`](#field-trusted-key-public-key) | 64 lowercase hexadecimal characters | Pinned public metadata signing key. |

<a id="source-at-the-documented-revision"></a>

## Source code

- [PackageCommandRuntime.cpp, which loads Registry configuration for package commands](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp)

## Related documentation

- [Manifest reference](/docs/toolchain/manifests/)
