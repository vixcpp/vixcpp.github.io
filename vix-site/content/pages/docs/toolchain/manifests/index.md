# Native project manifests

A native project's `vix.toml` names its project and targets. The current generator creates a C++20 executable with a small format-1 manifest:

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

Other native target kinds include static, shared, and interface libraries. Target dependencies should reflect what each target actually uses. A library can expose a public requirement to consumers or keep a private implementation requirement. SDK component requirements can be declared for a target with `[targets.sdk]` and `public` or `private` lists; the installed SDK metadata supplies the component usage and transitive link information.

The manifest is not a script. The CLI validates its fields and records package resolution in `vix.lock`. Use the installed command's help and repository examples when adding target kinds or fields beyond this introduction; arbitrary CMake configuration is not inferred from native TOML.
