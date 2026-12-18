# `registries.toml`

The CLI reads Registry routing and trust configuration from `$XDG_CONFIG_HOME/vix/registries.toml`, or `$HOME/.config/vix/registries.toml` when `XDG_CONFIG_HOME` is unset. `VIX_REGISTRY_CONFIG` overrides that path. This is user configuration for package acquisition, separate from project requirements and the generated lockfile. The format-1 root accepts only `format`, `registry`, `trusted-key`, and `recovery-key`.

Each `[[registry]]` entry requires a logical `id`, an `authority-id`, and a nonempty `locations` array. Each location is a supported HTTPS or local `file:` metadata base. The authority ID connects routing to the keys used to authenticate metadata; a mirror is not independently trusted merely because it serves the same bytes. Duplicate or ambiguous routes are rejected.

Each `[[trusted-key]]` entry requires `authority-id`, `key-id`, `algorithm = "ed25519"`, and a 64-character lowercase hexadecimal `public-key`. Each `[[recovery-key]]` entry requires `authority-id`, `algorithm = "ed25519"`, and its own public key in the same encoding. A recovery key is independently pinned authority for authorized signing-key transitions; the currently active signing key cannot authorize its own replacement. Configure real keys obtained through an authenticated operator channel. Never copy example or test keys into production trust.

In Vix 3.0.2, an absent file leaves the built-in official route and its verified public recovery trust anchor available. No endpoint may bypass signature verification. A malformed file fails rather than silently dropping a trust anchor or reverting to the implicit authority. The CLI also persists authenticated lifecycle and trust state; removing a local object or switching offline does not erase a previously authenticated terminal revocation. See the [Registry guide](/docs/toolchain/registry/) for the trust and freshness policy.

The official Vix 3.0.2 distribution already contains the public recovery anchor for the `vix` Registry and `vix-authority` authority. A user file is not required for that route. An explicit user configuration remains authoritative and can select a different trusted authority or private Registry. Verify custom keys independently before installing them; a Registry endpoint cannot establish the trustworthiness of a key it returns unauthenticated. Vix 3.0.1 did not include the official recovery anchor and required manual trust configuration.

TLS certificate verification is a separate connection check against the host's CA trust configuration. A valid certificate does not replace signed metadata verification, and an Ed25519 key does not repair a broken TLS certificate chain. On Linux, Vix 3.0.2 discovers a usable system CA bundle when neither `SSL_CERT_FILE` nor `SSL_CERT_DIR` is set; explicit settings retain precedence. These variables are not fields of this manifest. Do not disable either verification layer to resolve a configuration error.

| Table | Required fields | Purpose |
| --- | --- | --- |
| Root | `format = 1` | Selects the configuration grammar. |
| `[[registry]]` | `id`, `authority-id`, `locations` | Routes one logical Registry to one signing authority and one or more locations. |
| `[[trusted-key]]` | `authority-id`, `key-id`, `algorithm`, `public-key` | Pins an Ed25519 metadata signing key. |
| `[[recovery-key]]` | `authority-id`, `algorithm`, `public-key` | Pins an independent Ed25519 recovery authority. |

All table names and fields above are literal. The key values are public keys; private signing or recovery material must never be placed in this client file. A route is not a trust anchor by itself.

<!-- version-history:official-registry-bootstrap:start -->
## Version history

<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>
<div class="technical-table-scroll" role="region" aria-label="official-registry-bootstrap version history" tabindex="0"><table class="technical-table version-history-table"><thead><tr><th scope="col">Version</th><th scope="col">Applies to</th><th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th><th scope="col">Observable behavior</th><th scope="col">Remaining limits</th></tr></thead><tbody><tr><td>3.0.1</td><td>Implicit official Registry route with no user trust configuration</td><td><span class="technical-status technical-status--known-issue technical-status-tone-caution">Known issue</span></td><td>The CLI knew the official endpoint but could not authenticate package metadata until a verified public trust key was configured manually.</td><td>Explicit private Registry configuration already supported its own keys.</td></tr><tr><td>3.0.2</td><td>Implicit official Registry route on published host CLIs</td><td><span class="technical-status technical-status--addressed technical-status-tone-positive">Addressed</span></td><td>The CLI includes the official public recovery anchor and authenticates operational keys through its recovery-signed trust manifest.</td><td>Explicit user configuration remains authoritative. Private Registries still need independently verified keys.</td></tr></tbody></table></div>

Source for the behavior above: [Vix 3.0.1](https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/src/project/native/PackageCommandRuntime.cpp) · [Vix 3.0.2](https://github.com/vixcpp/cli/blob/15c38163654edce4d7616e5342d67db317cc3a9a/src/project/native/PackageCommandRuntime.cpp). Execution examples elsewhere on this page retain their stated versions.
<!-- version-history:official-registry-bootstrap:end -->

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
