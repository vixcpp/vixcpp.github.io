## Error memory and performance {#memory-and-performance}

An `ErrorIdentity` contains a view of a static domain literal and a numeric code. An `Error` stores an identity, an owned `std::string` message, an owned vector of `Context` records, and shared ownership of an optional cause. Object size, alignment, small-string optimization and allocation behavior vary by C++ implementation and target; do not treat measurements on one host as an ABI promise.

| Operation | Potential cost |
| --- | --- |
| Define/copy an identity | No dynamic domain allocation; value copy. |
| Construct an identity-only `Error` | No message/context/cause payload is requested. |
| Construct a message | Caller-side string construction or owned string storage can allocate. |
| Add context | Context argument construction and vector growth can allocate. Lvalue overload also copies existing message and contexts. |
| Construct a cause | Shared cause state can allocate. |
| Copy an `Error` | Message and contexts copied; cause shared, not recursively cloned. |
| Traverse causes | Linear in the number of links visited; long chains retain multiple `Error` objects. |

Vix catches `std::bad_alloc` in certain Vix-controlled diagnostic allocations and calls its internal termination path. It does **not** convert exhaustion into a recoverable `Error`. Allocation while preparing `std::string` or `Context` arguments before entering a Vix member follows ordinary C++ rules. The helper catches `std::bad_alloc`, not every exception a string or container operation might produce. In builds without C++ exceptions, the helper invokes the operation directly; behavior of allocation failure then follows that build's runtime and library.

Bound diagnostic growth at the application boundary: especially when user input becomes a context value or a cause chain is assembled repeatedly. Error supplies no global limit on message length, context count or cause depth. Detailed local measurements and compiler configurations belong in an engineering report rather than a universal performance claim.
