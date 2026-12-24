## Process guarantees and limitations {#guarantees-and-limitations}

Process in Vix 3.0.2 manages one native child at a time through an owning [`Process`](/docs/reference/process/types/process/) handle. Its public API separates configuration, launch, communication, observation and termination. The contracts below describe those boundaries; the [API reference](/docs/reference/process/) gives the exact declarations and errors.

### Launch and child outcome {#guarantees-and-limitations--launch-and-child-outcome}

[`Executable`](/docs/reference/process/types/executable/) and [`ProcessSpec`](/docs/reference/process/types/processspec/) prepare a selection and configuration. Their construction does not create a process or prove that a program can run. [`spawn()`](/docs/reference/process/functions/spawn/) attempts a native launch. A successful result gives the parent an observation handle; it does not prove that the child's loader, startup code or work will succeed.

An ordinary [`wait()`](/docs/reference/process/types/process/#wait) blocks until termination is observed or observation fails. An observed [`ExitStatus`](/docs/reference/process/types/exitstatus/) can describe a nonzero child exit. That is a successful observation of an unsuccessful child outcome. A status already observed by the provider is retained for later waits. The exact scheduling of parent and child is not specified.

| Event | What the parent knows | What remains possible |
| --- | --- | --- |
| `spawn()` fails | No usable `Process` handle was returned. | A preparation or native launch failure must be handled. |
| `spawn()` succeeds | A child was launched according to the provider. | The child can still fail or finish immediately. |
| `wait()` returns a status | Termination was observed. | The child may have exited nonzero or abnormally; unread pipe bytes can remain. |
| `wait()` returns an error | Observation failed. | The error is not the child's exit code. |

### Waiting constraints {#guarantees-and-limitations--waiting-constraints}

[`wait(WaitOptions)`](/docs/reference/process/types/process/#wait-options) returns a terminal [`Completion<ExitStatus>`](/docs/reference/standard/types/completion/). A requested [cancellation](/docs/standard/cancellation/) can stop this wait. A reached [deadline](/docs/standard/time/#deadlines) can produce [`wait_timed_out`](/docs/reference/process/errors/wait_timed_out/). Neither action terminates the child, closes its pipes or bounds the duration of a pipe read or write. A later wait can still observe the child.

The provider checks for an observable exit before checking cancellation and deadline during its polling cycle. Events close together may therefore produce success instead of cancellation or timeout. No exact wake-up latency is promised.

### Resources and communication {#guarantees-and-limitations--resources-and-communication}

[`Process`](/docs/reference/process/types/process/) owns its observation record and any parent pipe endpoints that have not been taken. [`take_stdin()`](/docs/reference/process/types/process/#take-stdin), [`take_stdout()`](/docs/reference/process/types/process/#take-stdout) and [`take_stderr()`](/docs/reference/process/types/process/#take-stderr) each transfer one configured endpoint. A transferred [`ChildInput`](/docs/reference/process/types/childinput/) or [`ChildOutput`](/docs/reference/process/types/childoutput/) owns its endpoint independently of the `Process` C++ object. A file-backed stream policy borrows an open [`files::File`](/docs/reference/files/types/file/) until `spawn()` duplicates the native handle.

Pipes carry bytes with finite buffering. Reads and writes can block and can transfer fewer bytes than requested. `wait()` does not drain a pipe. The application must arrange progress for every active stream, close writers when its protocol reaches end-of-input, and bound retained output. Process has no built-in asynchronous pipe operation or full-output collector.

### Termination and cleanup {#guarantees-and-limitations--termination-and-cleanup}

[`terminate()`](/docs/reference/process/types/process/#terminate) requests forced termination of the managed child. Its success is not proof that a terminal status has already been observed; call `wait()` when confirmation matters. Destroying `Process` releases parent resources and does not kill or synchronously wait for the child. It also does not close endpoints already transferred to separate objects.

Process does not expose a general graceful-shutdown protocol, process group, detached-process handle, descendant-tree termination, sandbox, CPU or memory quota, or portable resource limit. An application that needs these properties must design them separately for its deployment environment.

### Platform boundary {#guarantees-and-limitations--platform-boundary}

Linux, macOS, Windows and supported Android builds select native launch providers. WASI Preview 2 builds the public API but [`spawn()`](/docs/reference/process/functions/spawn/) returns [`unsupported_capability`](/docs/reference/process/errors/unsupported_capability/). Paths, environment names, argument encoding, handle inheritance, exit classification and cleanup differ by provider. See [platform support and security](/docs/domains/process/#platform-security).

The Process examples in these guides were executed on Linux x86-64 with Vix 3.0.2. That run does not establish identical behavior on other targets. The [specification index](/docs/specifications/) distinguishes approved normative contracts from archive material; no separate approved Process specification is currently published there.

### See also {#guarantees-and-limitations--see-also}

- [Ownership and thread safety](/docs/domains/process/#ownership-and-thread-safety)
- [Standard streams and pipes](/docs/domains/process/#streams-and-pipes)
- [Waiting and outcomes](/docs/domains/process/#waiting-and-outcomes)
- [Process error identities](/docs/reference/process/errors/)
