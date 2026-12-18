# Platform support

Vix is a C++ programming platform for native software development. Vix 3.0.2 has complete distributions for five Linux, Windows, and macOS **hosts**, plus SDKs for selected Android and WASI **targets**. A host runs the Vix CLI and native SDK. A target is where a compiled application will run. **Runtime support** describes what that application can actually do. An included target SDK alone does not establish runtime support.

- [Native hosts](#can-i-use-vix-on-my-operating-system) and [qualified OS versions](#which-operating-system-versions-are-supported)
- [Tools to install](#what-do-i-need-to-install) and [build backends](#does-vix-require-cmake-or-ninja)
- [Android and WebAssembly targets](#can-i-develop-for-android-or-webassembly)
- [Component availability](#which-vix-components-are-available-on-my-platform)
- [Production use](#can-i-use-vix-in-production), [limitations](#what-are-the-current-limitations), and [starting points](#where-do-i-start)

## Can I use Vix on my operating system?

Vix 3.0.2 publishes a complete CLI and matching native SDK for each host below. The [Downloads page](/downloads/) has the current archive filenames and signed verification information.

<p class="technical-scroll-hint">Scroll the table horizontally to see every column.</p>

| Operating system | Architecture | Distribution | Default native project backend | Qualified environment |
| --- | --- | --- | --- | --- |
| Linux | x86-64 GNU | Available | Vix Engine | Ubuntu 24.04 |
| Linux | ARM64 GNU | Available | CMake compatibility | Ubuntu 24.04 ARM |
| Windows | x86-64 MSVC | Available | CMake compatibility | Windows Server 2022 |
| macOS | x86-64 Intel | Available | CMake compatibility | macOS 15 Intel |
| macOS | ARM64 Apple Silicon | Available | CMake compatibility | macOS 15 |

Each archive passed [Vix 3.0.2 host qualification](/releases/v3.0.2/) on its designated runner. It contains the Vix CLI and SDK, but does not replace the host's C++ compiler or all system dependencies. Linux x86-64 uses the Vix Engine by default for ordinary native projects; the other hosts use a generated CMake project. [Native build system](/docs/toolchain/build-system/) explains when this choice changes.

## Which operating system versions are supported?

The table above names the **tested environments**, not minimum supported OS versions. A distribution exists for each listed OS and architecture. Release tests establish its behavior on the named runner. Other OS versions may work, but the release record does not independently verify them.

Linux compatibility also depends on architecture, compiler, runtime libraries, and system environment. Windows qualification used Windows Server 2022. macOS qualification used macOS 15 runners; Apple Developer ID signing, notarization, and browser-download Gatekeeper behavior were outside that qualification. Consult the [release qualification record](/releases/v3.0.2/) and test the environment in which you plan to deploy.

## What do I need to install?

Use a C++20-capable toolchain compatible with the selected host SDK. The archive supplies Vix libraries and tools, not a general-purpose C++ compiler.

| Host | Compiler or platform toolchain | Additional tools for the default native project backend |
| --- | --- | --- |
| Linux x86-64 GNU | Compatible GCC or Clang | CMake and Ninja are not required on the qualified Vix Engine path. |
| Linux ARM64 GNU | Compatible GCC or Clang | CMake and Ninja. |
| Windows x86-64 MSVC | Compatible MSVC tools | CMake and Ninja. |
| macOS Intel | Compatible Apple development toolchain | CMake and Ninja. |
| macOS Apple Silicon | Compatible Apple development toolchain | CMake and Ninja. |

An external CMake project or a dependency requiring a CMake-config export can need CMake and Ninja on Linux x86-64 too. Target builds require the relevant external compiler and platform SDK. This table does not assert universal minimum compiler or OS versions. Start with [Installation](/docs/installation/), [complete distributions](/docs/toolchain/distributions/), and the [build-system guide](/docs/toolchain/build-system/).

## Can I develop for Android or WebAssembly?

Yes, for the documented targets. Every complete host archive includes the three target SDKs below. The release exercised cross-compilation **from the Linux x86-64 host distribution**; equivalent builds from the other four hosts were not established.

<p class="technical-scroll-hint">Scroll the table horizontally to see every column.</p>

| Target | Architecture | Included target SDK | External toolchain | Release qualification |
| --- | --- | --- | --- | --- |
| Android | ARM64-v8a | Android API 21 | Compatible Android NDK | Cross-compilation tested from Linux x86-64; physical-device execution not verified. |
| Android | x86-64 | Android API 21 | Compatible Android NDK | Cross-compilation tested from Linux x86-64; physical-device execution not verified. |
| WebAssembly / WASI | `wasm32-wasip2` | WASI Preview 2 | Compatible wasi-sdk; suitable runtime for execution | Cross-compilation and limited runtime checks; partially tested. |

There is no published Android or WASI **host CLI** archive. Android target compilation does not establish app permissions or physical-device behavior. WASI Preview 2 is not browser WebAssembly, and its host-granted capabilities differ from native OS facilities. The [distribution guide](/docs/toolchain/distributions/) explains the SDK layout. Check the component matrix before choosing a target.

## Which Vix components are available on my platform?

This matrix summarizes Vix 3.0.2 component availability. **Supported** refers to a documented capability boundary, not comprehensive runtime testing. **Not verified** describes missing runtime evidence, not explicit exclusion. Read the linked Domain contract for individual operations and the [status definitions](/docs/statuses/#qualification-status) for these terms.

<p class="technical-scroll-hint">Scroll the matrix horizontally to see every platform.</p>

| Component | Linux | Windows | macOS | Android | WASI Preview 2 |
| --- | --- | --- | --- | --- | --- |
| [Vix Standard](/docs/standard/) | Supported | Supported | Supported | Core interfaces available; `input` and `print` unsupported | Core interfaces available; `input` and `print` unsupported |
| [Files](/docs/domains/files/) | Supported | Supported | Supported | Provider available; device runtime not verified | Provider available; host-granted paths; runtime scope limited |
| [Process](/docs/domains/process/) | Supported | Supported | Supported | Provider available; device runtime not verified | Process creation unsupported |
| [Network](/docs/domains/network/) | Supported | Supported; runtime scope limited | Supported; runtime scope limited | Backend available; device runtime not verified | Cooperative backend; background and blocking modes unsupported |
| [Concurrency](/docs/domains/concurrency/) | Supported | Supported; runtime scope limited | Supported; runtime scope limited | Worker provider available; device runtime not verified | Worker creation unsupported |
| [TLS](/docs/domains/tls/) | Supported with matching OpenSSL | Build available with matching OpenSSL; runtime security qualification limited | Build available with matching OpenSSL; runtime security qualification limited | Unsupported by the current build gate | Unsupported by the current build gate |
| [HTTP](/docs/domains/http/) | Supported HTTP/1.1; HTTPS needs TLS | Build available; runtime scope limited | Build available; runtime scope limited | Unsupported by the current build gate | Unsupported by the current build gate |

**Availability is not qualification.** The release qualified complete host archives and selected SDK consumers, but did not run every Domain operation on every host. Domain documentation gives narrower evidence: [Files platforms](/docs/domains/files/platform-support/), [Process platforms](/docs/domains/process/platform-security/), [Network platforms](/docs/domains/network/platform-support/), [Concurrency platforms](/docs/domains/concurrency/platform-support/), [TLS provider](/docs/domains/tls/provider-and-platform/), and [HTTP interoperability](/docs/domains/http/interoperability-and-platform/). Standard's [input and output contract](/docs/standard/input-output/) identifies Android and WASI restrictions. The [Technical Status registry](/docs/statuses/) records published issues by version.

## Does Vix require CMake or Ninja?

**Not always.** On Linux x86-64, ordinary native `vix.toml` projects normally use the Vix Engine, which plans compiler and linker work without generating a CMake project. The other four published hosts use a generated CMake compatibility backend for native manifests and require CMake and Ninja for that workflow.

A native project whose dependency graph explicitly requires a CMake-config export can select the compatibility route even on Linux x86-64. An existing external CMake project continues to use CMake. The SDK also provides CMake exports for projects that consume Vix without a native Vix manifest. See [Native build system](/docs/toolchain/build-system/) for backend selection and tool requirements.

## Can I use Vix in production?

Vix 3.0.2 is a published stable release with qualified host distributions. Production suitability depends on the components and operations your application uses, its deployment environment, failure handling, and security requirements. Host qualification does not certify every API or runtime configuration. Review the relevant [Domain contracts](/docs/domains/) and [technical issues](/docs/statuses/), then test your application in its intended environment. No safety-critical certification is claimed here.

## What are the current limitations?

- The five host archives do not qualify every OS version, architecture, compiler, or runtime configuration.
- Android and WASI SDKs are cross-compilation targets, not native Vix CLI hosts. Android physical-device execution and cross-compilation from the other four host archives remain unverified by the release record.
- WASI has different runtime capabilities: Process and Concurrency worker creation are unavailable; Network uses a cooperative provider with restricted execution modes.
- Native manifests on Linux ARM64, Windows, and macOS use the CMake compatibility backend. External compilers, platform SDKs, and runtimes may still be required.
- macOS Developer ID signing and notarization were not part of release qualification.
- Automatic managed [`vix upgrade`](/docs/toolchain/commands/upgrade/) is experimental. Archive-based installation follows [manual replacement guidance](/docs/toolchain/distributions/).
- Individual Domain operations have additional platform and permission limits. Read the linked Domain pages before relying on a specific operation.

## Which platform should I choose?

| I want to... | Starting point |
| --- | --- |
| Build a Linux x86-64 native application | Linux x86-64 complete distribution. |
| Develop on Linux ARM64 | Linux ARM64 complete distribution and compatible compiler. |
| Develop on Windows | Windows x86-64 distribution and MSVC tools. |
| Develop on macOS Intel or Apple Silicon | Matching macOS distribution and Apple development tools. |
| Cross-compile for Android | Linux x86-64 qualified host, matching Android target SDK, and Android NDK. |
| Build a WASI application | Linux x86-64 qualified host, WASI Preview 2 target SDK, and compatible wasi-sdk. |
| Use Vix in an external CMake project | Matching native Vix SDK and its CMake exports. |

These are starting points, not guarantees that every target feature is available or qualified.

## Where do I start?

Get the signed archive from [Downloads](/downloads/), then follow [Installation](/docs/installation/) and [Getting started](/learn/). Use the [build-system guide](/docs/toolchain/build-system/) to select a workflow, [Domains](/docs/domains/) for capability boundaries, and the [API reference](/docs/reference/) for exact public contracts.
