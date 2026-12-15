# Vix Standard

Vix Standard is a small set of C++ interfaces for program input and output, argument access, operational errors, terminal outcomes, cancellation, and time. It supplies a common vocabulary used by Vix Domains. It does not replace the C++ language, the Standard Library, operating-system facilities, or third-party libraries. Use ordinary C++ containers, strings, RAII, and `<chrono>` where their contracts fit; use a Vix interface when its explicit result, identity, or operation contract is useful.

The public declarations audited here are the 14 application-facing headers under `standard/include/vix/` at Vix source revision `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The installed executable used for examples reports `vix 3.0.0-dev.127227c`; it is a separate development revision. Headers under `vix/detail/` are implementation support, not application API. The umbrella `<vix/standard.hpp>` includes the public components but introduces no additional identity.

## Start with a program

[`vix::print()`](/docs/reference/standard/functions/print/) writes supported values to stdout and returns whether this call detected a write failure. [`vix::input()`](/docs/reference/standard/functions/input/) reads a line, while `input<T>()` reads one supported token and converts it. [`vix::args()`](/docs/reference/standard/functions/args/) presents the arguments received by `main` as a borrowed view.

```cpp
#include <vix/Print.hpp>

int main()
{
    return vix::print("Hello, Vix!") ? 0 : 1;
}
```

```console
$ vix main.cpp
Hello, Vix!
```

The transcript is from a cached direct-source execution on Linux x86-64; an initial invocation may also show compilation progress. The shell supplies stdin, stdout, and stderr redirection. Vix Standard handles its own calls to those streams; it does not implement the shell's pipeline syntax.

## Outcomes and errors

[`Result<T>`](/docs/reference/standard/types/result/) holds either a successful value or an [`Error`](/docs/reference/standard/types/error/). [`Result<void>`](/docs/reference/standard/types/result-void/) expresses success without a value. An error has a stable [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) consisting of a domain and code; messages and context help humans understand a failure but are not its programmatic identity. Check a result before accessing its value or error. An invalid access terminates the process; it is not another recoverable result.

[`Completion<T>`](/docs/reference/standard/types/completion/) is terminal evidence for an operation that can succeed, fail, or be cancelled. It does not represent pending work. [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) can request cancellation; a [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) lets work observe that request. A request is cooperative and does not prove that the work has stopped. The [results and errors](/docs/standard/results-errors/) and [completion and cancellation](/docs/standard/completion-cancellation/) chapters explain how these states differ.

## Time constraints

[`Duration`](/docs/reference/standard/types/duration/) stores signed nanoseconds. [`MonotonicClock`](/docs/reference/standard/types/monotonicclock/) is for elapsed time and [`Deadline`](/docs/reference/standard/types/deadline/) boundaries. [`WallClock`](/docs/reference/standard/types/wallclock/) produces calendar-facing timestamps, which may move backward if the system clock changes. A deadline describes when work is no longer useful; the operation using it must enforce that constraint. See [time and deadlines](/docs/standard/time/).

## Where Standard appears

Standard supplies value and outcome types; each Domain still defines its own resource, operation, and lifetime contract. These are examples from the audited public headers:

| Domain | Standard interfaces in its public contract |
| --- | --- |
| [Files](/docs/domains/files/) | File operations return `Result<T>` or `Result<void>` and report domain-specific `ErrorIdentity` values. |
| [Process](/docs/domains/process/) | Spawning and file-descriptor operations return `Result`; process waiting also accepts a `CancellationToken` and optional `Deadline`, with a `Completion` outcome. |
| [Network](/docs/domains/network/) | `Operation<T>` consumes cancellation and deadline options and yields a terminal `Completion<T>`; connection control uses `Result`. |
| [Concurrency](/docs/domains/concurrency/) | Work submission returns a `Result` for acceptance; accepted work publishes a `Completion` and can observe cancellation or deadlines. |
| [TLS](/docs/domains/tls/) | Configuration and channel construction use `Result` and TLS-specific error identities. |
| [HTTP](/docs/domains/http/) | HTTP operations compose `Result` with Network operation handles and optional deadlines. |

An error value does not own a file or operation handle unless its containing type explicitly does so. Cancellation and deadlines do not relax the Domain's rules for buffers, callbacks, or handles. Read the relevant Domain contract before releasing inputs to in-flight work.

## Platform and toolchain boundary

The audited headers target C++20. `Result`, `Error`, `Completion`, cancellation, and time are header-defined; `input` and `print` currently reject Android and WASI at compile time. Floating typed input additionally needs a standard library with floating `std::from_chars`. A source program still needs an appropriate installed compiler and Vix SDK. The installed Toolchain revision used for the transcripts is recorded separately above; a different SDK may expose a different contract.

| Learn the concept | Look up the API |
| --- | --- |
| [Input and output](/docs/standard/input-output/) | [`print()`](/docs/reference/standard/functions/print/), [`input()`](/docs/reference/standard/functions/input/), [input errors](/docs/reference/standard/errors/) |
| [Program arguments](/docs/standard/arguments/) | [`args()`](/docs/reference/standard/functions/args/), [`Arguments`](/docs/reference/standard/types/arguments/) |
| [Results and errors](/docs/standard/results-errors/) | [`Result<T>`](/docs/reference/standard/types/result/), [`Result<void>`](/docs/reference/standard/types/result-void/), [`Error`](/docs/reference/standard/types/error/), [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) |
| [Completion and cancellation](/docs/standard/completion-cancellation/) | [`Completion<T>`](/docs/reference/standard/types/completion/), [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/), [cancellation types](/docs/reference/standard/types/) |
| [Time and deadlines](/docs/standard/time/) | [`Duration`](/docs/reference/standard/types/duration/), [clocks and instants](/docs/reference/standard/types/), [`Deadline`](/docs/reference/standard/types/deadline/) |

## Source code

- [standard.hpp — public umbrella header](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)
- [Result.hpp — synchronous outcome representation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Result.hpp)
- [Completion.hpp — terminal operation outcomes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)

## Related documentation

- [Standard API reference](/docs/reference/standard/)
- [Files Domain](/docs/domains/files/)
- [Network Domain](/docs/domains/network/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [`vix run`](/docs/toolchain/commands/run/)
- [Platform support](/docs/platforms/)
