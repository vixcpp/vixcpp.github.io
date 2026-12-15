# `registries.toml`

The CLI reads Registry routing and trust configuration from `$XDG_CONFIG_HOME/vix/registries.toml`, or `$HOME/.config/vix/registries.toml` when `XDG_CONFIG_HOME` is unset. `VIX_REGISTRY_CONFIG` overrides that path. This is user configuration for package acquisition, separate from project requirements and the generated lockfile. The format-1 root accepts only `format`, `registry`, `trusted-key`, and `recovery-key`.

Each `[[registry]]` entry requires a logical `id`, an `authority-id`, and a nonempty `locations` array. Each location is a supported HTTPS or local `file:` metadata base. The authority ID connects routing to the keys used to authenticate metadata; a mirror is not independently trusted merely because it serves the same bytes. Duplicate or ambiguous routes are rejected.

Each `[[trusted-key]]` entry requires `authority-id`, `key-id`, `algorithm = "ed25519"`, and a 64-character lowercase hexadecimal `public-key`. Each `[[recovery-key]]` entry requires `authority-id`, `algorithm = "ed25519"`, and its own public key in the same encoding. A recovery key is independently pinned authority for authorized signing-key transitions; the currently active signing key cannot authorize its own replacement. Configure real keys obtained through an authenticated operator channel. Never copy example or test keys into production trust.

An absent file can leave built-in routing available, but no endpoint is entitled to bypass signature verification. A malformed file fails rather than silently dropping a trust anchor. The CLI also persists authenticated lifecycle and trust state; removing a local object or switching offline does not erase a previously authenticated terminal revocation. See the [Registry guide](/docs/toolchain/registry/) for the trust and freshness policy.

| Table | Required fields | Purpose |
| --- | --- | --- |
| Root | `format = 1` | Selects the configuration grammar. |
| `[[registry]]` | `id`, `authority-id`, `locations` | Routes one logical Registry to one signing authority and one or more locations. |
| `[[trusted-key]]` | `authority-id`, `key-id`, `algorithm`, `public-key` | Pins an Ed25519 metadata signing key. |
| `[[recovery-key]]` | `authority-id`, `algorithm`, `public-key` | Pins an independent Ed25519 recovery authority. |

All table names and fields above are literal. The key values are public keys; private signing or recovery material must never be placed in this client file. A route is not a trust anchor by itself.

## Source at the documented revision

[src/project/native/PackageCommandRuntime.cpp](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/project/native/PackageCommandRuntime.cpp).
