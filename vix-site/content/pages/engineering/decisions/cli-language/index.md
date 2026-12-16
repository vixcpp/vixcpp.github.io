# Commands should name work, not machinery

A development tool accumulates mechanisms: compilers, graph schedulers, caches, package stores and compatibility backends. Exposing each mechanism as a first-class command makes the interface harder to learn and ties scripts to implementation choices. Vix instead organizes its common commands around developer intentions: create a project, build a target, run a program, test, or manage a dependency.

```console
vix new example
vix build
vix run
```

These words remain useful even if the implementation of a native build changes. The distinction is most visible in native projects. A `vix.toml` describes Vix targets; it does not require the user to maintain a CMake project. CMake compatibility is a separate path for projects that already use CMake. The [Toolchain documentation](/docs/toolchain/) states the supported syntax of each current command.

## What deserves an option?

An option should describe a stable choice the developer understands: a target, configuration, platform, number of jobs, or program argument. A backend cache key, scheduler heartbeat, or internal graph node is different. Exposing the latter as ordinary command syntax would make an implementation detail look like a permanent user concept.

Some users still need backend-specific controls. A named compatibility boundary can expose them without implying that every native project understands the same flags. Compiler and linker arguments for a single source file, CMake configure arguments for an external CMake project, and runtime arguments for the program are three different channels. Combining them into an ambiguous trailing argument list risks sending a flag to the wrong process. Where a channel is supported, its command reference should define the boundary explicitly.

The principle is also a restraint on domain-specific commands. Vix is [a C++ programming platform for native software development](/docs/), so its foundational CLI should not assume that a project is a server, a website, or any other application category. A project can build such software without placing its architecture in the Toolchain grammar.

There is no timeless list of perfect commands. Direct source execution, for example, is a current supported workflow alongside project commands. The stable decision is to keep the public language about work and to document exceptional compatibility controls as such. The [Build command implementation](https://github.com/vixcpp/cli/blob/076a8be52e91219d7ed5425770acf73f28750440/src/commands/BuildCommand.cpp) is one implementation of this boundary.
