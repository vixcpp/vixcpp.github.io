## Result: Guarantees and limitations {#guarantees-and-limitations}

`Result` makes a completed operational outcome explicit. It is useful when the caller can act on a stable Vix ErrorIdentity and when a value may own resources. It does not impose one universal error-handling policy on every C++ interface.

| Established contract | Consequence |
| --- | --- |
| Exactly one success value or Error is constructed. | No default construction; inspect the active alternative. |
| Successful value can be consumed once. | `take()` and rvalue `value()` mark it unavailable while status stays true. |
| `Result<void>` represents success without data. | No `value()` or `take()` exists. |
| Invalid access terminates. | Check status and track whether the value was consumed. |
| Assignment is deleted. | Construct a new Result instead of replacing an existing outcome. |
| No pending or cancellation state. | Use the appropriate operation or Completion model for those concerns. |
| No integrated `map`, `and_then`, `or_else` or propagation macro. | Compose with explicit checks. |
| Type restrictions are enforced at compile time. | Do not use references, cv-qualified types, arrays or `Error` as `T`. |

Result's references and view payloads do not extend the lifetime of borrowed memory. Concurrent mutation or consumption needs external synchronization. Constructors and moves may inherit exceptions and allocations from `T`; Error diagnostics have their own allocation policy. No general ABI stability, fixed object size, allocation-free path, or performance advantage over another C++ error model is promised.

The current `std::variant` representation and consumption flag explain observed behavior but are implementation details, not public layout guarantees. A moved-from `T` follows its own contract; Vix does not promise it is empty. There is no public test for payload availability after consumption. If a C++ library already has a coherent exception or `std::expected` contract, adapt only at the boundary where Vix identity and propagation are needed.

Start with the [overview](/docs/standard/results/) or consult the exact [`Result<T>`](/docs/reference/standard/types/result/) and [`Result<void>`](/docs/reference/standard/types/result-void/) references.
