# Downloads

This page is the public entry point for official Vix distributions. The current development builds are **not** official release artifacts. Release packages, supported targets, checksums, signatures, and exact installation instructions will be listed here after final qualification. No unreleased version is presented as available.

## Installer compatibility

The existing [Unix installer](/install.sh) and [PowerShell installer](/install.ps1) endpoints remain available for compatibility with previously published distributions. They select released artifacts, check a published SHA-256 digest, and can verify a Minisign signature when that tool is available. Before installing, inspect the selected version and its verification result; a development-stage binary should not be treated as an official release.

A distribution contains the CLI and its matching SDK. Applications built with Vix do not ordinarily require the CLI at runtime, although a specific application can depend on C++ runtime libraries, SDK shared libraries, or other declared runtime libraries. See [installation requirements](/docs/installation/) and [platform support](/docs/platforms/).
