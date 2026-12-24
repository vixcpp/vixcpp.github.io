## Waiting and outcomes {#waiting-and-outcomes}

A successful launch is the beginning of the child's lifetime, not its result. The parent uses [\`Process::wait()\`](/docs/reference/process/types/process/#wait) to observe termination and [\`ExitStatus\`](/docs/reference/process/types/exitstatus/) to interpret the observed outcome. \`wait()\` blocks the calling thread; it neither drains pipes nor uses a [Concurrency](/docs/domains/concurrency/) execution resource.

### Three separate results {#waiting-and-outcomes--three-separate-results}

| Situation | Result and meaning | Parent action |
| --- | --- | --- |
| [\`spawn()\`](/docs/reference/process/functions/spawn/) fails | No usable \`Process\` was returned. Inspect its Process [error identity](/docs/reference/process/errors/). | Correct the configuration or report the launch failure. |
| \`wait()\` fails | Termination could not be observed through that call. Its error is not an exit code. | Inspect [\`wait_failed\`](/docs/reference/process/errors/wait_failed/) or [\`observation_lost\`](/docs/reference/process/errors/observation_lost/) and retain the handle while deciding recovery. |
| \`wait()\` returns \`ExitStatus\` with code zero | Observation succeeded and [\`succeeded()\`](/docs/reference/process/types/exitstatus/#succeeded) is true. | Apply the child's success contract. |
| \`wait()\` returns a nonzero normal code | Observation succeeded, but the child reported its own failure. | Interpret the code according to that program's documentation. |
| \`wait()\` returns an abnormal status | Termination was observed without an ordinary successful exit. | Report the condition without inventing a portable native signal or reason. |

A child can finish before \`spawn()\` returns. The parent can still wait using the returned handle. Once a terminal status has been observed, the provider caches it for repeated waits. A second wait does not rerun the program. The [first Process program](/docs/domains/process/#getting-started) demonstrates launch, observation and \`succeeded()\` with a real external executable.

### ExitStatus and ExitKind {#waiting-and-outcomes--exitstatus-and-exitkind}

[\`ExitKind\`](/docs/reference/process/enums/exitkind/) has \`exited\` and \`abnormal\`. [\`ExitStatus::kind()\`](/docs/reference/process/types/exitstatus/#kind) reports which was observed. [\`exit_code()\`](/docs/reference/process/types/exitstatus/#exit-code) returns an optional 32-bit code; it is absent for abnormal POSIX signal termination. \`succeeded()\` is true only for ordinary exit with code zero. A numeric code is defined by the child program and is not a Vix Process error identity.

Windows reports the result from \`GetExitCodeProcess\` as an \`exited\` status, including after a forced \`TerminateProcess\`. POSIX classifies signal termination as \`abnormal\`. Do not build a cross-platform signal policy on \`ExitKind\`; no public signal number is exposed.

[\`ProcessId\`](/docs/reference/process/types/processid/) identifies the managed child for observation and diagnostics. Its [\`display()\`](/docs/reference/process/types/processid/#display) text is not a portable numeric PID, a durable identity or a handle for arbitrary external processes. Native process IDs can be reused.

### Waiting with constraints {#waiting-and-outcomes--waiting-with-constraints}

[\`wait(WaitOptions)\`](/docs/reference/process/types/process/#wait-options) returns a terminal [\`Completion<ExitStatus>\`](/docs/reference/standard/types/completion/). \`Success\` contains an observed status; \`Cancelled\` means this wait observed a cancellation request; \`Failure\` can contain [\`wait_timed_out\`](/docs/reference/process/errors/wait_timed_out/) or an observation error. These states describe the parent's waiting operation, not the child's success.

A stopped wait does not stop the child. A later ordinary wait can observe its exit. The provider tests for an observable exit before cancellation and deadline during each polling cycle, so closely timed events do not have a universal wall-clock ordering guarantee. See [cancellation and deadlines](/docs/domains/process/#cancellation-and-deadlines) and [termination and cleanup](/docs/domains/process/#termination-and-cleanup).

### Pipes and repeated observation {#waiting-and-outcomes--pipes-and-repeated-observation}

If the child writes enough bytes to fill a pipe, a parent blocked in \`wait()\` may prevent the child from exiting. Drain or redirect active outputs while the child runs. Process termination and pipe EOF are related but distinct observations: buffered output can remain after the child has exited. See [standard streams and pipes](/docs/domains/process/#streams-and-pipes).

### Source code {#waiting-and-outcomes--source-code}

- [Process.hpp: process handle, waiting, termination and pipe transfer](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/include/vix/process/Process.hpp)
- [ProcessPosix.cpp: Linux, macOS and Android provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessPosix.cpp)
- [ProcessWindows.cpp: Windows provider](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/process/src/ProcessWindows.cpp)

### Related documentation {#waiting-and-outcomes--related-documentation}

- [Process overview](/docs/domains/process/)
- [Process API reference](/docs/reference/process/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
- [Files Domain](/docs/domains/files/)
- [Platform support](/docs/domains/process/#platform-security)
