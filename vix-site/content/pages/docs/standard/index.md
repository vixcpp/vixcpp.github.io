# Standard

The Vix.cpp Standard defines a shared language for operations that may fail, complete asynchronously, or own system resources. A `Result` represents success or failure without relying on an exception or a message string as the only signal. An `Error` has an identity and context; the text presented to a human remains evidence, not a substitute for that identity.

An operation has a bounded lifetime and reaches a terminal completion. Cancellation is a request to stop cooperative work, not a claim that arbitrary C++ code can be forcibly terminated safely. Deadlines constrain when a result remains useful, while resource ownership determines who may retire a handle and when an operation may still refer to it.

The Standard supplies the common contracts used by the [Domains](/docs/domains/). Its normative source specifications and conformance records are archived for review in the website repository. The public API reference will expand as those specifications are reviewed.
