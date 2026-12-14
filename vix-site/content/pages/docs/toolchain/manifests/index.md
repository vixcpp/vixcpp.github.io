# Project and package files

Vix.cpp uses separate declarative files for different ownership boundaries. Developers edit `vix.toml` to describe a native project and `vix.package.toml` to publish exports. The Toolchain generates `vix.lock` as exact resolution evidence. A separately installed executable plugin declares its command and target in `vix.plugin.toml`. These formats are not scripts; the parser rejects unknown fields and unsupported shapes rather than guessing their intent.

A generated project begins with a small format-1 `vix.toml`:

```toml
format = 1

[project]
name = 'sample'
cxx-standard = 'c++20'

[[targets]]
name = 'sample'
kind = 'executable'
sources = ['src/main.cpp']
```

Read the individual references for [native projects](/docs/toolchain/manifests/vix-toml/), the [lockfile](/docs/toolchain/manifests/vix-lock/), [package contracts](/docs/toolchain/manifests/vix-package-toml/), and [plugins](/docs/toolchain/manifests/vix-plugin-toml/). A native manifest may describe executable, static, shared, or interface targets and target-scoped public or private relationships. The installed SDK's versioned metadata supplies component usage; a manifest does not need to encode Vix.cpp's internal linker ordering.

The CLI remains the final validation authority. Keep a generated lockfile with an application when reproducibility matters, but change requirements through the manifest or the package commands rather than editing internal node identities by hand. External CMake configuration remains a distinct compatibility route; arbitrary CMake scripts are not interpreted as native TOML.
