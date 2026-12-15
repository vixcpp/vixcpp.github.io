# Vix.cpp

A C++ programming platform for native software development.

Vix brings a shared [Standard](/docs/standard/), six [Domains](/docs/domains/), a [Toolchain](/docs/toolchain/), and package distribution through the [Registry](/docs/toolchain/registry/) into one C++20 platform. Programs use a compatible C++ compiler and the matching Vix SDK. Start with a source file; use a `vix.toml` project when you need declared targets, tests, or dependencies.

[Start learning](/learn/) · [Read the documentation](/docs/) · [Get Vix](/downloads/)

<!-- home-split -->

## Run a C++ source file

Save this as `main.cpp`:

```cpp title=main.cpp
#include <vix/Print.hpp>

int main()
{
    vix::print("Hello, Vix!");
    return 0;
}
```

On the installed Linux CLI, the first invocation compiled and ran the file. The second reused the executable:

```console
$ vix main.cpp
Compiling main...
Compiling main 0.92s
Hello, Vix!
$ vix main.cpp
Hello, Vix!
```

Both commands exited with status 0. The compilation time is an observation from this machine. [Direct execution](/docs/toolchain/commands/run/) builds when needed and then runs the program; [`vix build main.cpp`](/docs/toolchain/commands/build/) produces an executable without running it.

## Programming model

The [Standard](/docs/standard/) defines results and errors, operation completion, cancellation, timing, input, output, and argument access. These are common contracts for code using the system capabilities below.

| Domain | Capability |
| --- | --- |
| [Files](/docs/domains/files/) | Paths, files, directories, metadata, and synchronous I/O. |
| [Process](/docs/domains/process/) | Native child processes and their execution. |
| [Network](/docs/domains/network/) | Connections, listeners, and network operations. |
| [Concurrency](/docs/domains/concurrency/) | Execution and coordination of concurrent work. |
| [TLS](/docs/domains/tls/) | Authenticated channels over Network. |
| [HTTP](/docs/domains/http/) | HTTP/1.1 messages and exchanges. |

Each Domain has its own platform and resource limits. The [Files guide](/docs/domains/files/getting-started/) and [Files API reference](/docs/reference/files/) show the available depth of the published symbol-level documentation.

## Projects, builds, and packages

A native project describes sources, targets, tests, and package uses in [`vix.toml`](/docs/toolchain/manifests/vix-toml/). The Toolchain can [create](/docs/toolchain/commands/new/), [build](/docs/toolchain/commands/build/), [run](/docs/toolchain/commands/run/), [test](/docs/toolchain/commands/test/), and [format](/docs/toolchain/commands/fmt/) such projects. The native build engine constructs ordinary projects without CMake or Ninja on the qualified Linux x86-64 path. Other published hosts currently use a generated CMake compatibility backend for native manifests, and external CMake projects have their own supported integration path. All paths still need a suitable C++ compiler, linker, SDK, and applicable system libraries. See [build system](/docs/toolchain/build-system/) and [platform support](/docs/platforms/) for the boundaries.

[Dependencies](/docs/toolchain/dependencies/) are declared in the project and resolved into [`vix.lock`](/docs/toolchain/manifests/vix-lock/). The [Registry](/docs/toolchain/registry/) and Git are package sources in the same dependency graph. [`vix add`](/docs/toolchain/commands/add/) declares a requirement; [`vix install`](/docs/toolchain/commands/install/) materializes locked content; [`vix update`](/docs/toolchain/commands/update/) resolves again. Registry availability and trust configuration matter before a package can be acquired.

## Diagnostics and development environment

The Toolchain reports build and runtime failures with diagnostic identities, context, and source evidence where available. Use the [diagnostic index](/docs/diagnostics/) to inspect an identity and its limits. The CLI also supports [development watching](/docs/toolchain/commands/dev/) and [source formatting](/docs/toolchain/commands/fmt/).

Vix programs remain C++ source files, so an editor can use its C++ support with the matching compiler and SDK headers. This site does not yet publish a verified editor-specific setup guide or claim an official editor extension. The CLI command documentation is the reference for builds and diagnostics.

## Release and development

The latest published release is [Vix 3.0.0](https://github.com/vixcpp/vix/releases/tag/v3.0.0). The current [Downloads](/downloads/) page lists the complete archives and verification material; developers who obtained the initial Linux-only 3.0.0 publication should use the corrected current distribution. Published native hosts include Linux x86-64 and ARM64, Windows x86-64, and macOS Intel and Apple Silicon. Target SDKs and individual Domain operations have narrower qualification boundaries described in [platform support](/docs/platforms/).

Vix is [developed in the open](https://github.com/vixcpp/vix) by [Softadastra](https://softadastra.com/). The [community page](/community/) links contribution and security reporting paths; [engineering records](/engineering/) explain decisions and qualification evidence.
