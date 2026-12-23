# Install Vix on macOS

Use the published Vix 3.0.2 host archive for macOS Intel or Apple Silicon.

## Prerequisites

Install Apple Command Line Tools with `xcode-select --install` and check that `clang++` can compile C++20. Native [`vix.toml`](/docs/toolchain/manifests/vix-toml/) builds on these published hosts currently use the generated CMake compatibility backend; install CMake and Ninja as well.

## Choose and download

Select the exact host archive on [Downloads](/downloads/). The bundled Android and WASI SDKs are target inputs, not host executables.

## Verify and extract

Replace `<host>` in the command below with `x86_64-macos` or `aarch64-macos`, according to the archive you downloaded. Verify the signed manifest and archive with the [release verification procedure](/docs/installation/verification/) before extracting. Extract to a directory you control; keep `bin` and the SDK together.

```console
$ mkdir -p "$HOME/Applications"
$ tar -xzf vix-<host>-3.0.2.tar.gz -C "$HOME/Applications"
```

## Configure PATH

First run the executable by its full path. To select it in the current shell, add its `bin` directory to `PATH`:

```console
$ export PATH="/path/to/extracted/bin:$PATH"
```

## Check the installation

Check the selected executable and its version. Keep the matching SDK alongside it.

```console
$ /path/to/extracted/bin/vix --version
```

## Run a first program

Save the complete example in [First program](/learn/first-program/) as `main.cpp`, then run `vix main.cpp` from that directory. The compiler and SDK must both be available. See the [run command](/docs/toolchain/commands/run/) for this single-file form.

```console
$ vix main.cpp
```

## Continue

Create a [native project](/learn/first-project/) or read the [Toolchain build system](/docs/toolchain/build-system/) for backend details.
