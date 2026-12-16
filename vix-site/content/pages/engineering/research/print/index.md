# How Print reached the Standard

The original Print work began as a private C++20 experiment. Its question was narrower than replacing every output facility: could a small Standard interface print common values predictably without making Files or Process a dependency of Standard? The research compared formatting rules, call cost and resource use. Its candidate contract and later qualification record must be read as different stages, not as three simultaneous public APIs.

## The design choices

The experiment kept one function name, `vix::print(values...)`. Top-level values receive one separating space and a trailing newline, including the zero-argument call. Numeric formatting uses C++20 character conversion rather than the process locale. These rules make the displayed result predictable without requiring a stream object in each application.

The candidate used a `bool` result so an ordinary statement could ignore it while a caller concerned about output failure could test it. This is deliberately weaker than durable delivery. A C stdout stream may accept bytes during a call and fail later when flushed. A broken pipe also interacts with the process's operating-system signal disposition. The current [`print()` reference](/docs/reference/standard/functions/print/) defines the observable result and supported value types.

The research also considered extending Print with output options or a caller-supplied sink. Neither had a settled overload, ownership or Unicode policy at that stage. Keeping stdout as the first public destination avoided silently making a file handle, terminal renderer or third-party formatter part of Standard. String literals and string views are treated as values, never as format strings. This avoids a separate class of format-string interpretation that a simple value printer does not need.

## Resource and synchronization boundaries

The public implementation formats into bounded chunks and serializes calls made through `vix::print` with its own mutex. This makes two such calls coherent relative to each other, but it does not coordinate independent `printf`, C++ stream or direct descriptor writes. An output failure or nesting limit may leave a prefix visible before `false` is returned. Calling code that requires transactional output needs a different protocol; a single `print()` call is not a transaction.

The original prototype used a stack staging buffer. It compared a zero-initialized buffer with one that initialized only the bytes actually written, and examined the cost of flushing every call. The first comparison informed an implementation choice; the second showed a contract trade-off. Flushing could make some errors observable earlier, but changes buffering and throughput and still cannot prove that a terminal or remote consumer received durable output. A reusable thread-local buffer was considered and rejected as unnecessary retained memory for the measured use. Recursive container formatting also required a depth policy before public exposure.

The research also examined allocation, formatting and syscall behavior under particular local workloads. Those observations informed the candidate, but they are not general performance guarantees or a claim that `print()` always has lower cost than another C++ output facility. The later qualification established a bounded native execution path and documented platform restrictions. The current audited header rejects Android and WASI, so the historical intention to keep Standard broadly portable did not mean identical availability for this interface.

## Historical and current status

`vix-print-research.md` was research against revision `919a281d96da6cf86350e4e699d2f6c802107715`; it changed no public API. `vix-print-candidate-contract.md` described a private candidate at `e0d2866`. `vix-print-final-qualification.md` recorded Standard integration work after baseline `85d905556a1f71c6896f5438567eac21de64c8b8`. These are source-stage markers, not publication dates. For current behavior, use [input and output](/docs/standard/input-output/) and the [public header at the audited source revision](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Print.hpp).
