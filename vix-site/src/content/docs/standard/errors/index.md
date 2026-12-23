# Errors

[`vix::Error`](/docs/reference/standard/types/error/) represents an operational failure. It has an [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) for program decisions and optional text, context and cause for explanation. An error is not a success value; place it in a [`Result`](/docs/standard/results/) or [`Completion`](/docs/standard/completion/) when an operation returns an outcome.

## Identity and presentation

An identity has a nonempty compile-time domain and a nonzero code. Compare the complete identity. Two errors can share a message yet mean different things; messages may change without changing programmatic meaning. An application or reusable library can define its own domain and a documented set of codes. Vix 3.0.2 does not provide a global domain reservation service. See [defining identities](/docs/standard/errors/identities/).

An `Error` may have no message. It owns any message and context strings it receives. [`message()`](/docs/reference/standard/types/error/#message) returns a borrowed `std::string_view`; [`contexts()`](/docs/reference/standard/types/error/#contexts) returns a borrowed span; [`cause()`](/docs/reference/standard/types/error/#cause) returns a nullable borrowed pointer. Keep the error alive and unchanged while using these views.

Use [context and causes](/docs/standard/errors/context-and-causes/) when moving an error through software layers. Enrichment can allocate. Vix-controlled allocation exhaustion during diagnostic operations terminates rather than returning a partial error. Copies preserve identity, message, context and a shared immutable cause. Concurrent const reads of an immutable error are safe; concurrent mutation or movement of the same object requires synchronization.

## Choose the failure channel

| Mechanism | Meaning |
| --- | --- |
| `Error` | Description and identity of an operational failure. |
| Failed `Result` | A returned success-or-failure outcome containing an `Error`. |
| C++ exception | Failure reported through the language's exception mechanism. Vix does not translate arbitrary exceptions automatically. |
| Contract violation | Incorrect API use, such as reading the wrong `Result` state; may terminate. |
| Process exit status | What the process reports to its parent or shell. |
| [Toolchain diagnostic](/docs/diagnostics/) | A construction or execution message from the Vix tools. |

These channels can be connected by application policy, but they are not interchangeable. For example, a CLI can inspect an error identity and then choose an exit status; the identity is not itself that status. The [API reference](/docs/reference/standard/types/error/) gives exact constructors and accessors.
