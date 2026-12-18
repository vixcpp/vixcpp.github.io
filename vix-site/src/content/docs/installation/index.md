# Installation and requirements

The current stable release, [Vix 3.0.2](/releases/v3.0.2/), is published as one complete archive for each qualified host: Linux x86-64 GNU, Linux ARM64 GNU, Windows x86-64 MSVC, macOS Intel, and macOS Apple Silicon. Choose the matching file in [Downloads](/downloads/). Each archive contains the `vix` executable, its matching native SDK, and the Android ARM64 API 21, Android x86-64 API 21, and WASI Preview 2 target SDKs. Those target SDKs are cross-compilation inputs, not native host executables.

You control where the archive is extracted. An installation receipt, administrator privilege, bootstrap installer, online activation, and additional Vix component downloads are not required for ordinary programming. Keep the directory structure together: the CLI discovers its matching SDK relative to the executable. You may move the extracted distribution or keep several versions in separate directories. If you add a `bin` directory to `PATH`, verify which executable your shell selects.

Before replacing an older installation, read the [migration guide](/docs/installation/migration/). The Vix 3.0 CLI does not offer `vix uninstall`; a previous-generation installation may provide that command.

## Verify the archive

Authenticate the canonical `release-manifest.toml` with `release-signature.toml` and the independently trusted Ed25519 public key. The signed manifest identifies each archive by host, direct URL, exact size, and SHA-256 digest. Check the archive bytes against that signed entry before extracting them. The [verification guide](/docs/installation/verification/) gives the procedure and explains the role of `SHA256SUMS` and GitHub provenance. A checksum file downloaded from the same untrusted source is not, by itself, a publisher signature.

On Linux and macOS, a verified `.tar.gz` may be extracted with the system `tar` utility; on Windows, a verified `.zip` may be extracted with the native archive facilities. Use the exact filename listed on Downloads. The Vix 3.0.0 Linux x86-64 `-r2` filename belongs to that earlier publication, not to Vix 3.0.2.

After extraction, run the executable **by its path** before changing `PATH`:

```console
$ /path/to/extracted/bin/vix --version
$ /path/to/extracted/bin/vix help
```

On Windows, use `bin\\vix.exe` in the extracted directory. The verified Vix 3.0.2 archive reports `vix 3.0.2`; an older archive reports its own version. Keep the executable and SDK from that same archive together. A manually extracted copy does not become a managed installation merely because it is on `PATH`.

## External development tools

The archive supplies Vix, not an external C++ compiler or an operating-system SDK. Native C++20 or C++23 builds need a compatible compiler, linker, and host development environment. Cross-compiling with a bundled Android or WASI target SDK still requires the corresponding external Android NDK or wasi-sdk toolchain. On Linux x86-64, an ordinary native `vix.toml` project uses the Vix Engine without CMake or Ninja. The other published hosts currently use a generated CMake compatibility backend for native manifests and therefore need CMake and Ninja. An external CMake project or an explicit CMake-config package also needs the compatibility route.

The five host archives passed independent extraction and relocation qualification on their corresponding CI runners. Cross-compilation with the bundled target SDKs was exercised from the Linux x86-64 complete archive; equivalent execution from the other four hosts remains unverified. Consult [platform support](/docs/platforms/) and the relevant [Domain](/docs/domains/) before relying on a platform-specific capability.

## Try a program

Save the [first program](/learn/first-program/) and run it with the extracted executable. `vix run main.cpp` builds and executes it, while `vix build main.cpp` publishes a named executable in the invocation directory. A built application can still depend on its host C++ runtime, Vix shared libraries, and other linked dependencies. Test the application in the environment in which you intend to run it.

## Use the official Registry

Vix 3.0.2 includes the public recovery trust anchor for the [official Registry](/docs/toolchain/registry/). On qualified Linux hosts, the CLI locates a usable system CA bundle when no certificate path is set. Registry HTTPS certificate checks and signed package metadata verification remain required. You do not need to create `registries.toml` or set `SSL_CERT_FILE` for the official service when the system CA store is available. Explicit certificate and Registry configuration still take precedence.

From a configured native project with an executable target, you can add a published package and run the project:

```console
$ vix add gaspardkirira/hello-lib --version exact=1.0.0
$ vix run
```

The [dependency guide](/docs/toolchain/dependencies/) explains how to use a package export in your target. Adding a package alone does not link its exports automatically in every project.
