# Vix Standard

Vix Standard provides the shared C++ vocabulary for results, errors, terminal outcomes, cancellation, time, streams and program arguments. It is the foundation used by the Vix Domains, whether you are writing a command-line tool, a library, a compiler or another native program. Each Domain still defines its own resource, execution and lifetime contract.

Vix complements C++ and its standard library. Keep using ordinary containers, RAII, `std::chrono` and exceptions where they fit. Choose a Vix interface when its error identity, explicit outcome or coordination contract helps your design.

## Explore the concepts

| Family | Responsibility |
| --- | --- |
| [Results](/docs/standard/results/) | Return a value or an operational failure that a caller can handle. |
| [Errors](/docs/standard/errors/) | Give a failure a stable identity, explanation, context and optional cause. |
| [Completion](/docs/standard/completion/) | Represent the final success, failure or cancellation of an operation. |
| [Cancellation](/docs/standard/cancellation/) | Request and observe cooperative cancellation. |
| [Time](/docs/standard/time/) | Represent intervals, clock observations and monotonic deadlines. |
| [Input and output](/docs/standard/input-output/) | Read standard input and print supported values to standard output. |
| [Program arguments](/docs/standard/arguments/) | Borrow and inspect the arguments supplied to `main`. |

A `Result` describes one completed success or failure. A `Completion` also distinguishes cancellation, but neither type starts work. A cancellation request and a deadline are constraints that an operation provider must observe; they do not stop a thread or run a timer.

## Headers and portability

Include the header for the interface you use, such as `<vix/Result.hpp>` or `<vix/Deadline.hpp>`. The convenience `<vix/standard.hpp>` includes the public Standard components. On Android and WASI it deliberately omits `Print.hpp` and `Input.hpp`; including either of those headers directly on these targets is rejected at compile time. The other headers are C++20 interfaces, subject to the relevant compiler and standard-library support. A host distribution and an Android or WASI target SDK are different environments; see [platform support](/docs/platforms/).

The current stable generation is [Vix 3.0.2](/releases/v3.0.2/). The [API reference](/docs/reference/standard/) records declarations and member contracts. The [specifications index](/docs/specifications/) explains the status of normative texts; archived drafts are not additional promises.

## In a larger program

[Files](/docs/domains/files/) returns results and domain-specific errors. [Concurrency](/docs/domains/concurrency/) separates work admission from its later completion. [Process](/docs/domains/process/) and [Network](/docs/domains/network/) illustrate cancellation and deadlines. Consult the particular Domain for the outcome it publishes when work, cancellation and time limits compete.

The [first program](/learn/first-program/) is a short starting point. From there, choose a family above or go directly to its [API reference](/docs/reference/standard/).

The terminal examples use Vix 3.0.2 on Linux x86-64. A first invocation may also print compilation progress; the transcripts show subsequent executions and the program output.
