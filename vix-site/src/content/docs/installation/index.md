# Install Vix

Choose the host distribution for your computer. Vix 3.0.2 provides complete archives for Linux x86-64 GNU and ARM64 GNU, macOS Intel and Apple Silicon, and Windows x86-64 MSVC. Each includes the CLI and its matching native SDK.

| Host | Installation guide |
| --- | --- |
| Linux x86-64 GNU or ARM64 GNU | [Linux](/docs/installation/linux/) |
| macOS Intel or Apple Silicon | [macOS](/docs/installation/macos/) |
| Windows x86-64 MSVC | [Windows](/docs/installation/windows/) |

The Android ARM64 API 21, Android x86-64 API 21 and WASI Preview 2 SDKs bundled in these archives are **targets for cross-compilation**, not host installations. See [platform support](/docs/platforms/) for their qualified scope.

Before extraction, [verify the signed archive](/docs/installation/verification/). If you used Vix 2, follow the [migration guide](/docs/installation/migration/). Keep the CLI and SDK in the same extracted distribution; Vix locates the SDK relative to its executable.
