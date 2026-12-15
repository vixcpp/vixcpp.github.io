# Getting started

Standard can be used on its own or together with any of the Vix domains. The following programs use individual Standard headers and require C++20. They introduce console output, program arguments, typed input and operational errors.

The examples use the native Vix command-line workflow. Install Vix using the [installation instructions](/docs/installation/) before proceeding. The console examples require a target on which Print and Input are available; these interfaces are not currently exposed on Android or WASI.

## Writing a program

Create a file named `main.cpp`:

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, Vix!") ? 0 : 1;
}
```

Run the program with the Vix toolchain:

```sh
vix run main.cpp
```

Expected output:

```text
Hello, Vix!
```

[`print()`](/docs/standard/input-output/print/) writes to standard output. When given several values, it separates them with spaces and appends a newline. It returns `true` if the output was accepted by the C stream without an error detected during the call. It does not guarantee that the stream has been flushed.

The return value of `main()` is the application's exit status. In this program, zero indicates success and one indicates a detected output failure. These values are chosen by the program; they are not Vix diagnostic codes.

## Reading input

Use [`input()`](/docs/standard/input-output/input/) to read a line from standard input. A prompt can be supplied as an argument. Unlike `print()`, input returns a `Result` containing either the requested value or an error.

A template argument selects typed input. The following program reads an integer:

```cpp
#include <vix/Input.hpp>
#include <vix/Print.hpp>

int main()
{
    auto number = vix::input<int>("Enter an integer: ");

    if (!number)
    {
        const auto& error = number.error();

        if (error.identity() == vix::input_error::end_of_input)
            return vix::print("No input.") ? 2 : 1;

        if (error.identity() == vix::input_error::invalid_syntax)
            return vix::print("Expected an integer.") ? 2 : 1;

        if (error.identity() == vix::input_error::numeric_range)
            return vix::print("Integer is out of range.") ? 2 : 1;

        return vix::print("Input failed:", error.message()) ? 2 : 1;
    }

    return vix::print("Value:", number.value()) ? 0 : 1;
}
```

For example, entering `42` produces the message `Value: 42`. Entering `abc` produces `Expected an integer.` and the program exits with status 2.

The Boolean conversion of [`Result<T>`](/docs/standard/results/result/) indicates whether the operation succeeded. Call `value()` only on a successful, unconsumed result, and `error()` only on a failed result. Violating these preconditions terminates the process rather than producing another recoverable error.

The program distinguishes input failures by comparing their error identities. The message is used only for display. See [Error identity](/docs/standard/errors/error-identity/) for the distinction between identity and diagnostic text.

The messages in this introductory program are written to stdout. `print()` does not expose a stderr selector. Programs with separate output and diagnostic channels must account for that distinction.

Typed integer input reads a token, not an entire line. Input is synchronous and can block while waiting for data. The supported types, parsing rules and resource limits are described in [Input](/docs/standard/input-output/input/) and [Parsing](/docs/standard/input-output/parsing/).

## Program arguments

[`args()`](/docs/standard/arguments/arguments/) constructs an `Arguments` view over the arguments supplied to `main`. The view does not copy the argument strings. Its size and iteration range exclude the program name, which can be obtained separately with `program()`.

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
{
    const auto arguments = vix::args(argc, argv);

    if (arguments.empty())
        return vix::print("Expected at least one argument.") ? 2 : 1;

    for (auto argument : arguments)
    {
        if (!vix::print(argument))
            return 1;
    }

    return 0;
}
```

When invoked with two user arguments, `alpha` and `beta`, the program produces:

```text
alpha
beta
```

The argument array and its strings must remain valid while the view or any returned string view is used. Indexed access starts at the first user argument, not the executable name. Check `size()` before indexing; out-of-range access is a contract violation.

See [Arguments](/docs/standard/arguments/) for iteration, indexing and lifetime rules.

## From a source file to a project

A single source file is sufficient for the preceding examples. For a native Vix project, use a `vix.toml` manifest to describe the project and its build configuration. The Vix build engine provides the native construction workflow; CMake is a supported integration path for projects that use it, not a prerequisite for the programming model presented here.

Refer to the [build system](/docs/toolchain/build-system/) and [project manifest](/docs/toolchain/manifests/vix-toml/) documentation for the manifest format, target configuration and native build commands. This chapter does not prescribe a manifest for the single-file examples.

## Where to continue

The next chapters introduce the contracts shared by Standard and the Vix domains. Start with [Errors](/docs/standard/errors/) and [Results](/docs/standard/results/) before using operations that return values or failures. [Completion](/docs/standard/completion/) adds a distinct cancellation outcome, while [Time](/docs/standard/time/) and [Cancellation](/docs/standard/cancellation/) describe the primitives used to express time boundaries and cooperative cancellation.
