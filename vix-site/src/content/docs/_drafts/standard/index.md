# Standard

Vix Standard defines the common types and functions used by Vix applications and domains. It covers operational errors, results, cancellation-aware completion, time, deadlines, cancellation, process arguments, and console input and output.

The public interfaces are declared in the `vix` namespace. Standard requires C++20, is implemented in headers, and does not depend on the other Vix domains. An application can use it without using Files, Process, Network, Concurrency, TLS or HTTP.

## Headers

Include `<vix/standard.hpp>` when a program uses several Standard primitives. Individual headers can also be included directly when only a particular interface is needed.

| Header                     | Public interfaces                                                                                                                                                                                                                      |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vix/ErrorIdentity.hpp`    | [`ErrorIdentity`](/docs/standard/errors/error-identity/)                                                                                                                                                                               |
| `vix/Error.hpp`            | [`Error`](/docs/standard/errors/error/)                                                                                                                                                                                                |
| `vix/Result.hpp`           | [`Result<T>`](/docs/standard/results/result/), [`Result<void>`](/docs/standard/results/result-void/)                                                                                                                                   |
| `vix/Completion.hpp`       | [`Completion<T>`](/docs/standard/completion/completion/), [`Completion<void>`](/docs/standard/completion/completion-void/), [`CompletionStatus`](/docs/standard/completion/completion-status/)                                         |
| `vix/Duration.hpp`         | [`Duration`](/docs/standard/time/duration/)                                                                                                                                                                                            |
| `vix/WallInstant.hpp`      | [`WallInstant`](/docs/standard/time/wall-instant/)                                                                                                                                                                                     |
| `vix/MonotonicInstant.hpp` | [`MonotonicInstant`](/docs/standard/time/monotonic-instant/)                                                                                                                                                                           |
| `vix/WallClock.hpp`        | [`WallClock`](/docs/standard/time/wall-clock/)                                                                                                                                                                                         |
| `vix/MonotonicClock.hpp`   | [`MonotonicClock`](/docs/standard/time/monotonic-clock/)                                                                                                                                                                               |
| `vix/Deadline.hpp`         | [`Deadline`](/docs/standard/time/deadline/)                                                                                                                                                                                            |
| `vix/Cancellation.hpp`     | [`CancellationSource`](/docs/standard/cancellation/cancellation-source/), [`CancellationToken`](/docs/standard/cancellation/cancellation-token/), [`CancellationRegistration`](/docs/standard/cancellation/cancellation-registration/) |
| `vix/Print.hpp`            | [`print()`](/docs/standard/input-output/print/)                                                                                                                                                                                        |
| `vix/Input.hpp`            | [`input()`](/docs/standard/input-output/input/), `input_error`                                                                                                                                                                         |
| `vix/Args.hpp`             | [`Arguments`](/docs/standard/arguments/arguments/), [`args()`](/docs/standard/arguments/arguments/)                                                                                                                                    |

The convenience header does not include other Vix domains. On Android and WASI it also omits `Print.hpp` and `Input.hpp`, which are unavailable on those targets in the current implementation.

## Errors and results

An `Error` describes an operational failure. Its identity consists of a domain and a numeric code. The message, cause and diagnostic context provide additional information, but they do not determine the identity of the error. Code that handles a specific failure should compare identities rather than diagnostic strings.

`Result<T>` contains either a successful value of type `T` or an `Error`. An operation that returns no value on success can use `Result<void>`. Check the result before accessing its value or error. A successful result can transfer its value through `take()`; after the transfer, success remains observable, but the consumed value cannot be accessed again.

Operations that distinguish cancellation from failure can use `Completion<T>` or `Completion<void>`. A completion represents one of three terminal outcomes: success, failure or cancellation. It does not represent pending work and does not schedule or execute an operation.

See [Errors](/docs/standard/errors/), [Results](/docs/standard/results/) and [Completion](/docs/standard/completion/) for the corresponding contracts.

## Time and deadlines

Standard separates quantities of time from points in time. `Duration` represents a signed quantity of time; `WallInstant` represents a point on the Unix timeline; `MonotonicInstant` represents a point in a process-local monotonic clock domain.

Use `WallClock::now()` when recording a timestamp that has meaning outside the current execution, such as the time an event occurred. The system clock may be adjusted, so consecutive observations are not necessarily increasing. Use `MonotonicClock::now()` to measure elapsed time or establish time boundaries within the same process. Monotonic instants have no calendar meaning and must not be persisted for comparison across processes.

These time types represent nanoseconds using signed 64-bit integers. The resolution and accuracy of clock observations depend on the environment. Arithmetic that exceeds the representable range violates the contract; use the checked arithmetic functions when such a failure must be handled by the application.

A `Deadline` specifies a point in monotonic time. It can be inspected to determine whether its boundary has been reached or how much time remains. Constructing a deadline does not start a timer or interrupt an operation. The operation must implement the behavior associated with the deadline.

See [Time](/docs/standard/time/) and [Deadline](/docs/standard/time/deadline/).

## Cancellation

Cancellation is a cooperative request. A `CancellationSource` provides the authority to request cancellation, while a `CancellationToken` allows a consumer to observe the shared cancellation state. A `CancellationRegistration` manages the lifetime of a registered callback.

The first cancellation request marks the shared state and invokes registered callbacks synchronously. A callback registered after cancellation has been requested may execute during registration. Neither a cancellation request nor observation of that request establishes that an operation has stopped. Standard does not forcibly terminate threads or provide an execution scheduler.

The rules governing callback execution, registration lifetime and concurrent access are described in [Cancellation](/docs/standard/cancellation/).

## Input, output and program arguments

`print()` writes supported values to standard output, separated by spaces and followed by a newline. Its Boolean return value reports whether the call accepted its output into the C stream without detecting an error. Success does not imply that the stream was flushed or that another process has received the data.

`input()` reads a line or a typed token from standard input and returns a `Result`. Syntax errors, numeric range errors, end of input and I/O failures are distinguished through error identities. Reading is synchronous and may block.

The `args()` function constructs an `Arguments` view over the argument array supplied to `main`. The view excludes the program name from iteration; `program()` provides separate access to it. Arguments are borrowed rather than copied, so the underlying array and strings must remain valid while the view or any returned string views are in use.

For example, on a target that provides Print:

```cpp
#include <vix/Args.hpp>
#include <vix/Print.hpp>

int main(int argc, char** argv)
{
    const auto arguments = vix::args(argc, argv);

    for (auto argument : arguments)
    {
        if (!vix::print(argument))
            return 1;
    }

    return 0;
}
```

The program writes each user argument on a separate line. With no user arguments it produces no output. A failed print causes it to return a nonzero application exit status.

See [Input and output](/docs/standard/input-output/) and [Arguments](/docs/standard/arguments/).

## Contracts and resource management

Not every failure is represented by an `Error`. For example, accessing the value of a failed `Result`, indexing an argument outside its valid range or performing unrepresentable ordinary time arithmetic violates a precondition. The current implementation terminates the process for these violations, including in Release builds. Standard does not expose a general recoverable fault-handling interface for them.

The allocation policy also distinguishes process heap exhaustion from operational errors. Vix-controlled allocations governed by this policy do not manufacture a recoverable `Error` when memory cannot be allocated. This does not establish a global memory bound, nor does it govern arbitrary allocations or exceptions in application-supplied types.

The resource and concurrency contracts depend on the particular primitive. A borrowed argument view, an owning error value and a shared cancellation state have different lifetime requirements. Consult [Contracts](/docs/standard/contracts/) and [Resource management](/docs/standard/resource-management/) before relying on those properties in a larger system.

## Platform support

Most Standard primitives are exposed independently of the native domains. Print and Input are specifically unavailable on Android and WASI in the current headers. The presence of an interface does not establish identical runtime behavior or qualification on every target. For example, clock resolution, stream behavior and available execution facilities depend on the platform.

See [Platform support](/docs/standard/platform-support/) and [Guarantees and limitations](/docs/standard/guarantees-and-limitations/) for the applicable restrictions and validation scope.

## Further reading

[Getting started](/docs/standard/getting-started/) introduces the use of Standard in a Vix program. The [Standard API reference](/docs/reference/standard/) is intended for direct lookup of public types, functions, methods, enumerations and error identities. The individual chapters explain how the primitives behave and how their contracts affect application design.
