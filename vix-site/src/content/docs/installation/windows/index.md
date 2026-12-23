# Install Vix on Windows

Use the published Vix 3.0.2 host archive for Windows x86-64 MSVC.

## Prerequisites

Install Visual Studio 2022 Build Tools with the Desktop development with C++ workload and a Windows SDK. Open a Developer PowerShell with `cl.exe` available. Native [`vix.toml`](/docs/toolchain/manifests/vix-toml/) builds currently use the generated CMake compatibility backend; install CMake and Ninja and make them available in that shell.

## Choose and download

Select the exact host archive on [Downloads](/downloads/). The bundled Android and WASI SDKs are target inputs, not host executables.

## Verify and extract

Verify the signed manifest and archive with the [release verification procedure](/docs/installation/verification/) before extracting. Extract to a directory you control; keep `bin` and the SDK together.

```powershell
Expand-Archive -LiteralPath .\vix-x86_64-windows-msvc-3.0.2.zip -DestinationPath $HOME\vix-3.0.2
```

## Configure PATH

First run the executable by its full path. To select it in the current shell, add its `bin` directory to `PATH`:

```powershell
$env:PATH = "C:\path\to\extracted\bin;$env:PATH"
```

## Check the installation

Check the selected executable and its version. Keep the matching SDK alongside it.

```powershell
& "C:\path\to\extracted\bin\vix.exe" --version
```

## Run a first program

Save the complete example in [First program](/learn/first-program/) as `main.cpp`, then run `vix main.cpp` from that directory. The compiler and SDK must both be available. See the [run command](/docs/toolchain/commands/run/) for this single-file form.

```powershell
vix main.cpp
```

## Continue

Create a [native project](/learn/first-project/) or read the [Toolchain build system](/docs/toolchain/build-system/) for backend details.
