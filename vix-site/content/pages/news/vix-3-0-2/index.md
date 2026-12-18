# Vix 3.0.2 improves Registry access

Vix 3.0.2 was published on December 18, 2026. This CLI maintenance release makes the official Vix Registry usable from a new installation on qualified Linux hosts without a manual CA path override or user-created Registry trust file.

The Linux CLI now locates a usable system CA bundle when no certificate path is configured. It also includes the official Registry's public recovery trust anchor, which authenticates the trust manifest and the signing keys it authorizes. Certificate-chain, hostname, and package-signature verification remain required. Custom certificate settings and private Registry configuration remain available.

Vix 3.0.2 preserves the Vix 3.0 programming model. Read the [release details](/releases/v3.0.2/) for conditions and qualification, choose an archive from [Downloads](/downloads/), or follow the [installation guide](/docs/installation/). The [official Registry](https://registry.vixcpp.com/) lists published packages.
