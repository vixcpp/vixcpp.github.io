# Errors

An operational failure needs an identity that code can recognize and an explanation a person can understand. [`vix::Error`](/docs/reference/standard/types/error/) holds both, with optional context and a cause. [`vix::ErrorIdentity`](/docs/reference/standard/types/erroridentity/) is the stable pair of domain and code. An `Error` is a value; constructing one neither throws it nor prints a diagnostic.

```text
Operation → Result<T> → success: T
                      → failure: Error → identity + message + contexts + optional cause
```

[`Result<T>`](/docs/reference/standard/types/result/) carries an operation's success or failure. [`Completion<T>`](/docs/reference/standard/types/completion/) serves completed asynchronous operations. Neither changes the identity of an `Error` it contains. An `Error` can also exist independently while a library prepares or translates a failure.

## Choose the right channel

| Mechanism | What it communicates |
| --- | --- |
| `Error` | An operational failure with a programmatic identity. |
| Failed `Result` | The failure alternative of a returned outcome. |
| C++ exception | Control transfer through C++ exception handling; arbitrary exceptions are not converted automatically. |
| Contract violation | Incorrect use of an interface, such as accessing the wrong `Result` alternative; it may terminate. |
| Compiler or [Toolchain diagnostic](/docs/diagnostics/) | A problem constructing or running the program. |
| Process exit code | A decision made by the application when it exits. |

An application may map an error identity to an exit code or diagnostic. The identity itself is neither an exception nor an exit status. A human-readable message is useful for reporting but must not drive recovery logic.
