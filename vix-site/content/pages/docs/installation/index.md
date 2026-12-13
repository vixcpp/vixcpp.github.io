# Installation and requirements

Vix requires a compatible C++20 compiler and a supported operating environment. The CLI and SDK must come from the same distribution; mixing development-stage artifacts from different revisions is unsupported. See [Downloads](/downloads/) for the status of public packages and their verification material. No development-stage build is advertised there as an official release.

The existing Unix and PowerShell installer endpoints remain available for previously published distributions. They check the published archive digest. Minisign verification is performed when the verifier is present. Inspect the selected release, target architecture, checksum, and signature result before using a downloaded binary.

A built application normally runs without the Vix CLI or compiler, but it can require C++ runtime libraries, SDK shared libraries, managed TLS libraries, or dependencies introduced by the application itself. Match the target OS and ABI, and test the executable after relocation. [Platform support](/docs/platforms/) distinguishes a current qualification from a conceptual portability goal.
