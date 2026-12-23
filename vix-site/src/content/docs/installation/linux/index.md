# Install Vix on Linux

Use the published Vix 3.0.2 host archive for Linux x86-64 GNU or ARM64 GNU.

## Prerequisites

A C++20 compiler and linker (GCC or Clang), C++ development headers and the native system development libraries required by your program. The native Vix Engine builds ordinary [`vix.toml`](/docs/toolchain/manifests/vix-toml/) projects on Linux x86-64 without CMake or Ninja. Other host configurations may use the CMake compatibility backend; install CMake and Ninja when that backend is selected.

## Choose and download

Select the exact host archive on [Downloads](/downloads/). The bundled Android and WASI SDKs are target inputs, not host executables.

## Verify and extract

Replace `<host>` in the command below with `x86_64-linux-gnu` or `aarch64-linux-gnu`, according to the archive you downloaded. Verify the signed manifest and archive with the [release verification procedure](/docs/installation/verification/) before extracting. Extract to a directory you control; keep `bin` and the SDK together.

```console
$ mkdir -p "$HOME/opt"
$ tar -xzf vix-<host>-3.0.2.tar.gz -C "$HOME/opt"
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
