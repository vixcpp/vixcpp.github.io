# Standard types

Types describe values, operation outcomes, time constraints, and borrowed argument views.

[`Arguments`](/docs/reference/standard/types/arguments/) borrows storage from the program entry point. Results and errors describe operational outcomes. Completion adds a distinct cancelled outcome. Cancellation tokens and deadlines provide information that participating operations may observe; constructing either one does not stop work or start a timer.

- [`vix::Arguments`](/docs/reference/standard/types/arguments/): A borrowed view of the user arguments in `main`.
- [`vix::Arguments::iterator`](/docs/reference/standard/types/arguments-iterator/): Forward iterator over borrowed argument strings.
- [`vix::Result<T>`](/docs/reference/standard/types/result/): A success value or an operational `Error`.
- [`vix::Result<void>`](/docs/reference/standard/types/result-void/): Success without a payload, or an operational `Error`.
- [`vix::ErrorIdentity`](/docs/reference/standard/types/erroridentity/): Stable operational error identity: a domain and a code.
- [`vix::Error`](/docs/reference/standard/types/error/): An owned diagnostic value for a recoverable operation failure.
- [`vix::Error::Context`](/docs/reference/standard/types/error-context/): Owned key/value diagnostic context.
- [`vix::Completion<T>`](/docs/reference/standard/types/completion/): A terminal success, failure, or cancellation outcome.
- [`vix::Completion<void>`](/docs/reference/standard/types/completion-void/): Terminal outcome without a success payload.
- [`vix::CancellationSource`](/docs/reference/standard/types/cancellationsource/): Authority to request cooperative cancellation.
- [`vix::CancellationToken`](/docs/reference/standard/types/cancellationtoken/): Read-only observation and callbacks for a cancellation request.
- [`vix::CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/): Move-only lifetime handle for a cancellation callback.
- [`vix::Duration`](/docs/reference/standard/types/duration/): Signed nanosecond interval.
- [`vix::MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/): Instant in the process-local steady clock domain.
- [`vix::MonotonicClock`](/docs/reference/standard/types/monotonicclock/): Read the C++ steady clock for elapsed time and deadlines.
- [`vix::WallInstant`](/docs/reference/standard/types/wallinstant/): Signed nanoseconds since the Unix epoch.
- [`vix::WallClock`](/docs/reference/standard/types/wallclock/): Read the system clock for wall timestamps.
- [`vix::Deadline`](/docs/reference/standard/types/deadline/): A monotonic time boundary, without an active timer.

## Example

```cpp
auto deadline = vix::Deadline::after(vix::Duration::milliseconds(500));
if (deadline.reached())
{
    // This check observes time; the Deadline did not interrupt any work.
}
```

The fragment uses a monotonic deadline. Pass it to an operation that explicitly supports deadlines when a waiting limit is needed.

## Source code

- [standard.hpp: public header collection](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/standard.hpp)

## Related documentation

- [Standard overview](/docs/standard/)
- [Standard API reference](/docs/reference/standard/)
