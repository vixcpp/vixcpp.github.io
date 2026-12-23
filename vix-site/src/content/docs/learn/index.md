# Learn Vix.cpp

Learn introduces how the parts of Vix fit together. The [Documentation](/docs/) pages give the detailed contracts for individual commands and interfaces. Follow the steps below in order, or enter at the topic you need. The published learning guides currently cover a first program and a first project; the linked technical documentation carries the later steps without presenting unfinished learning drafts as complete chapters.

## 1. Install and run a first program

Begin with a [published host distribution](/docs/installation/) and a compatible C++20 compiler. Check the [platform requirements](/docs/platforms/) and [release verification](/docs/installation/verification/) guidance for the archive you use.

[First program](/learn/first-program/) shows a single `main.cpp`. Run it directly with `vix main.cpp`; the Toolchain compiles when needed and then executes the program. The [run command](/docs/toolchain/commands/run/) explains arguments, working directories, standard streams, caching, and exit status. A single source file does not need a project manifest.

## 2. Create a native project

[First project](/learn/first-project/) creates a project with [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Read [`vix new`](/docs/toolchain/commands/new/) when starting in a new directory, or [`vix init`](/docs/toolchain/commands/init/) when adopting an existing one. A native manifest declares targets, source files, tests, and relationships; [the manifest reference](/docs/toolchain/manifests/vix-toml/) explains its supported fields.

[`vix build`](/docs/toolchain/commands/build/) constructs artifacts. [`vix run`](/docs/toolchain/commands/run/) builds when needed and executes a selected program. On the qualified Linux x86-64 native path, the Vix build engine does not require CMake or Ninja. Other published hosts and some compatibility cases have different requirements, described in [build system](/docs/toolchain/build-system/) and [platform support](/docs/platforms/).

## 3. Use the programming model

The [Standard](/docs/standard/) gives operations a shared vocabulary for success, failure, ownership, completion, and time. Start with [results and errors](/docs/standard/results-errors/): a result must be checked before using its value, and an error identity conveys more than display text. Continue with [completion and cancellation](/docs/standard/completion-cancellation/) and [time and deadlines](/docs/standard/time/) when working with operations that outlive one synchronous call.

For ordinary interaction, use [Input and output](/docs/standard/input-output/) for [`vix::input()`](/docs/reference/standard/functions/input/) and [`vix::print()`](/docs/reference/standard/functions/print/), and [Arguments](/docs/standard/arguments/) for [`vix::args()`](/docs/reference/standard/functions/args/) and [`vix::Arguments`](/docs/reference/standard/types/arguments/). Those guides describe the actual signatures and platform restrictions. They are more useful than replacing every C++ standard type with a Vix-specific type.

## 4. Own resources and use Domains

The [Domains](/docs/domains/) apply Standard contracts to system capabilities. [Files getting started](/docs/domains/files/getting-started/) introduces a path and an open file; [resource ownership](/docs/domains/files/resource-ownership/) explains closing, moves, and failure handling. Continue with [reading](/docs/domains/files/reading-files/) and [writing](/docs/domains/files/writing-files/) when those operations are relevant.

The published [Process](/docs/domains/process/), [Network](/docs/domains/network/), [Concurrency](/docs/domains/concurrency/), [TLS](/docs/domains/tls/), and [HTTP](/docs/domains/http/) chapters introduce the other system capabilities. Each also has an [individual API reference](/docs/reference/). Read each Domain's platform and resource limits before composing them.

## 5. Develop and test a project

Use [`vix dev`](/docs/toolchain/commands/dev/) for the supported continuous development loop, [`vix test`](/docs/toolchain/commands/test/) for registered tests, and [`vix fmt`](/docs/toolchain/commands/fmt/) for source formatting. These commands have distinct effects; formatting does not test behavior, and building does not execute a program. The [command index](/docs/toolchain/commands/) keeps their options and related commands together.

## 6. Manage dependencies and diagnose failures

[Dependency management](/docs/toolchain/dependencies/) relates declarations in [`vix.toml`](/docs/toolchain/manifests/vix-toml/), exact selections in [`vix.lock`](/docs/toolchain/manifests/vix-lock/), acquired package content, and build artifacts. [`vix add`](/docs/toolchain/commands/add/) declares and resolves a requirement. [`vix install`](/docs/toolchain/commands/install/) materializes a locked graph; [`vix update`](/docs/toolchain/commands/update/) selects again; [`vix remove`](/docs/toolchain/commands/remove/) drops a root requirement. The [Registry guide](/docs/toolchain/registry/) explains source trust and lifecycle behavior.

When a command fails, keep its diagnostic identity and notes. The [diagnostic index](/docs/diagnostics/) leads to individual entries; [classification](/docs/diagnostics/classification/) explains what evidence supports them. A nonzero program exit and a failed build have different causes.

## Editors and next steps

Use a C++ editor with the compiler and SDK selected for the project. This site does not yet publish a verified editor-specific integration guide or official editor extension. Keep `vix.toml` as the project's build declaration and use the CLI's [build](/docs/toolchain/commands/build/), [test](/docs/toolchain/commands/test/), and [format](/docs/toolchain/commands/fmt/) results when checking a change.

For exact declarations, follow the [API reference](/docs/reference/) for Standard or the relevant Domain. The [coverage inventory](/docs/reference/coverage/) records the audited source revision and remaining limits.
