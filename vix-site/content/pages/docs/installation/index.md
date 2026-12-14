# Installation and requirements

Choose a published host archive from [Downloads](/downloads/) for the machine on which you will run Vix.cpp. The 3.0.0 release publishes a Linux x86-64 GNU host distribution. Its Android and WASI target SDK archives are cross-compilation inputs; they do not contain a native host CLI or the platform compiler.

## Verify and extract a host distribution

The release manifest is signed with the public Ed25519 authority key shown on [Downloads](/downloads/). Verify that signature and the archive's signed size and SHA-256 digest before installing. `SHA256SUMS` checks accidental corruption, but a checksum downloaded from the same untrusted location does not by itself authenticate the publisher. The release also provides GitHub provenance attestations and an explicit build identity file.

On a compatible Linux x86-64 GNU machine, extract the verified host archive into its own versioned directory:

```sh
version=3.0.0
prefix="$HOME/.local/opt/vix/$version"
mkdir -p "$prefix"
tar -xzf "vix-x86_64-linux-gnu-$version.tar.gz" -C "$prefix"
"$prefix/bin/vix" --version
```

The final command reports `vix 3.0.0` for that archive. Put `"$prefix/bin"` on `PATH` if you want the `vix` command in new shells. Keep different releases in separate directories; the CLI and SDK must belong to the same distribution. The archive is relocatable after extraction. The current release artifact includes its managed TLS runtime libraries, while ordinary C++ and operating-system runtime dependencies still apply.

## Optional managed installer

An installer may be published separately from the host archive. Check the [Installers table](/downloads/) for your actual host; the presence of a host archive does not imply an installer is available. If you choose the managed installer, download its archive and compare its bytes with the GitHub asset SHA-256 digest in the [JSON catalog](/downloads/index.json). This digest is not an independent Vix signature for the bootstrap. The installer then verifies the signed release manifest and host archive before activation; see [release verification](/docs/installation/verification/#installer-bootstrap) for the trust boundary.

For the published Linux installer, extract the downloaded archive into a temporary directory, check its provisioning, and then run it. Substitute the exact installer filename and digest listed for the release you selected:

```sh
installer_archive=DOWNLOADED_INSTALLER_FILENAME
expected_sha256=GITHUB_ASSET_SHA256_HEX
printf '%s  %s\n' "$expected_sha256" "$installer_archive" | sha256sum -c -
mkdir -p installer-staging
tar -xzf "$installer_archive" -C installer-staging
./installer-staging/bin/vix-installer --validate-provisioning
./installer-staging/bin/vix-installer
```

By default, the installer keeps versioned generations under `~/.local/share/vix` and exposes `~/.local/bin/vix`. Confirm that an older Vix executable does not precede it on `PATH`. If you are upgrading from an earlier generation, read the [migration guide](/docs/installation/migration/) before running the installer. Installation directories can differ when `VIX_HOME` or `XDG_DATA_HOME` is configured.

## Compiler and platform requirements

Vix.cpp's native project format requires C++20 or C++23. The Toolchain needs a compatible compiler and linker for the selected host or target. Installing Vix.cpp supplies the CLI and SDK, not every operating-system or cross-compilation toolchain. Native builds for supported projects use the Vix.cpp Engine; explicit external CMake-config package integrations and external CMake projects use their compatibility route and require CMake and its normal prerequisites.

The initial published host archive is Linux x86-64 GNU. Windows and macOS CI qualification of source and SDK components does not imply that a 3.0.0 host archive is published for those systems. Consult [Downloads](/downloads/) for the current distribution list and each [Domain](/docs/domains/) for its platform-specific contract.

## Check a standalone program

Save the [first program](/learn/first-program/) and run `vix main.cpp`. To publish an executable into the current directory, run `vix build main.cpp -r`; then execute `./main` without the Vix.cpp CLI. An application can still need the C++ runtime, SDK shared libraries, managed TLS libraries, or its own dependencies. Test a relocated application with the runtime libraries it actually uses.
