# Vix.cpp documentation

Vix.cpp provides a C++ Standard, six system Domains, and a Toolchain that builds applications and libraries. The Standard defines the result, error, completion, cancellation, and time contracts used across the Domains. The Toolchain turns standalone sources and declarative native projects into artifacts, and resolves Git and Registry packages through one lockfile.

Start with [installation](/docs/installation/), a [first program](/learn/first-program/), or a [first project](/learn/first-project/). The navigation on this page separates library contracts from Toolchain workflows. Each reference describes the behavior of the published implementation and calls out limits that affect ownership, portability, or security.

The website is the maintained source of public documentation. Historical engineering reports remain in the [website repository archive](https://github.com/vixcpp/vixcpp.github.io/tree/main/vix-site/content/archive); their observations and proposals are not automatically part of the released contract. The [specifications](/docs/specifications/) section identifies normative material explicitly.

## Choose a starting point

For application code, read [results and errors](/docs/standard/results-errors/) before using a Domain. For network services, read [Network](/docs/domains/network/), then [TLS](/docs/domains/tls/) and [HTTP](/docs/domains/http/) as needed. For reproducible builds, begin with [native project files](/docs/toolchain/manifests/) and [dependency management](/docs/toolchain/dependencies/).

The [Downloads](/downloads/) page lists only published distributions, their target platforms, and verification material. Platform support is described at the point where a capability is documented; the [compatibility overview](/docs/platforms/) links those contracts without replacing them.
