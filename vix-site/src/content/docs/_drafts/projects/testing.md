# Testing Vix software

Testing a C++ project requires separate evidence for compile-time contracts, linked executables and actual behavior under the target operating system. A source file that includes a header demonstrates only a limited part of the public interface; it cannot prove resource lifetime, cancellation races or socket permissions. Conversely, a passing runtime test on one Linux machine cannot establish that an Android ABI has been successfully compiled or that a WASI host grants an equivalent capability. Vix tests should therefore state exactly which configuration was exercised and which invariants were checked.

## Use the CLI's test command

The Vix 3 command is `vix test`; the old generation's `vix tests` should not be used as an assumed alias. Test selection, reporting and integration with an existing CMake/CTest project depend on the installed CLI contract. Keep the command, compiler, target platform and actual exit code in CI records, and distinguish test infrastructure failures from assertions inside the program. A missing test binary is not the same thing as a failed assertion, and an incorrectly configured external dependency is not a Vix Standard contract violation.

```bash title="Terminal — run tests"
vix test
```

## Deterministic and nondeterministic assertions

A pure arithmetic example can compare exact stdout with an expected string. A test depending on scheduling, ports, host clocks or a system error description should instead check the invariant established by the API: one completion publication, no double result consumption, a deadline result within its permitted set, or successful loopback byte exchange. A test that expects two worker tasks to print in a fixed order without synchronization is testing an accident, not the Concurrency contract. For filesystem tests, use temporary isolated directories and avoid deleting arbitrary user paths; for network tests, prefer ephemeral ports and explicit shutdown.

## Failure and error tests

Deliberately failing operations are valuable when their result is well specified. A missing file can exercise a Files `Error` path; a refused connection can exercise the network completion failure path; a cancelled pending task can demonstrate a distinct `Cancelled` result. Keep a record of stdout, stderr and the process's exit code, since an application can successfully *handle* an expected operation failure and exit zero. Do not manufacture compiler messages or stack traces, and do not use undefined behavior or destructive test cases merely to obtain dramatic red output.

## Release qualification

A strong release suite includes boundary values, ownership transitions, repeated shutdown, cancellation races, exception-disabled configurations and the actual supported target set. Maintain separate columns for compile-only, linked runtime, emulator and physical-device evidence so users can see what was really tested. The [Portability](/docs/portability) matrix and the [Internals](/docs/internals) architecture help identify the boundaries that matter most. Example transcripts in the public documentation should only be called verified after such commands have been executed and recorded.
