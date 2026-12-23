# Result and C++ error handling

[`Result<T>`](/docs/reference/standard/types/result/) is a C++20 interface with a fixed failure type, [`vix::Error`](/docs/reference/standard/types/error/). It fits code that wants domain/code identity and explicit caller-side handling. It does not replace exceptions or [`std::expected`](https://en.cppreference.com/cpp/utility/expected).

| Question | Vix `Result<T>` | `std::expected<T, E>` |
| --- | --- | --- |
| Language version | Vix Standard targets C++20. | Standardized in C++23. |
| Failure representation | Always `vix::Error`. | Caller chooses `E`. |
| Invalid value access | Contract violation; terminates. | `value()` throws `std::bad_expected_access` when exceptions are enabled. |
| Assignment and transformation | Assignment is deleted; no built-in `map` or `and_then`. | Provides assignment and C++23 monadic operations. |
| Value transfer | `take()` consumes the successful payload once. | Access follows `expected`'s own value-category rules. |

These are different contracts. Adapt explicitly at a boundary and decide what to do with the error identity, message and cause. There is no automatic conversion in either direction. Do not catch every exception and label it as a Vix operational error without defining the new identity and failure policy.

`Result` also does not promise exception-free construction of `T` or allocation-free error enrichment. The [ownership guide](/docs/standard/results/ownership/) describes payload lifetime; the [Error guide](/docs/standard/errors/) describes diagnostic storage. If a third-party API already uses `std::expected` or exceptions coherently, you may keep that interface and adapt only where Vix's error model is useful.
