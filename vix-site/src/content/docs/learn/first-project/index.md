# First project

With [Vix 3.0.2 installed](/docs/installation/) and a C++ compiler available, create a native executable project. The installation guides cover [Linux](/docs/installation/linux/), [macOS](/docs/installation/macos/) and [Windows](/docs/installation/windows/).

## Create the project

[`vix new`](/docs/toolchain/commands/new/) creates the `hello` directory. Enter it before running project commands:

```console
$ vix new hello
$ cd hello
```

## Look at the files

Vix 3.0.2 creates these starter files:

```text
hello/
├── vix.toml
└── src/
    └── main.cpp
```

[`vix.toml`](/docs/toolchain/manifests/vix-toml/) describes the build. `src/main.cpp` contains the program. Build state appears only after a build, so it is not part of this starter tree.

## Read the manifest

The generated `vix.toml` contains:

```toml
format = 1

[project]
cxx-standard = 'c++20'
name = 'hello'

[[targets]]
kind = 'executable'
name = 'hello'
sources = [ 'src/main.cpp' ]
```

The project is named `hello`, uses C++20 and has one executable target built from `src/main.cpp`. The [manifest reference](/docs/toolchain/manifests/vix-toml/) covers additional fields and targets.

## Read the program

The generated `src/main.cpp` is:

```cpp
#include <vix/Print.hpp>

int main()
{
  vix::print("Hello, world!");
  return 0;
}
```

Edit this file to change the program. [`vix::print`](/docs/reference/standard/functions/print/) writes its message to standard output.

## Run the project

[`vix run`](/docs/toolchain/commands/run/) builds the executable if needed, then starts it:

```console
$ vix run
```

The program prints `Hello, world!`. Vix may also display compilation and linking progress.

## Build the project

[`vix build`](/docs/toolchain/commands/build/) compiles without starting the program:

```console
$ vix build
```

For a Linux native build with Vix 3.0.2, the executable is under `.vix/build/<context>/backend/hello`. The context directory depends on the build configuration; it is not a path to hard-code. The [build command](/docs/toolchain/commands/build/) explains artifact locations for other backends. `vix run` selects the project target without requiring that path.

## Change and run again

In `src/main.cpp`, replace `"Hello, world!"` with `"Hello, Vix!"`. Run `vix run` again; the program prints `Hello, Vix!`.

## Continue

Explore the [Toolchain](/docs/toolchain/), [Standard](/docs/standard/) and [Domains](/docs/domains/). When the project needs packages, read [dependency management](/docs/toolchain/dependencies/) and the [Registry](/docs/toolchain/registry/).
