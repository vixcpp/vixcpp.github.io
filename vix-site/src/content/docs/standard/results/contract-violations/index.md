## Result: Contract violations {#contract-violations}

A failed operation is represented by a valid `Result` holding an `Error`. Misusing a Result is different: the program has violated a precondition. In Vix 3.0.2, the confirmed invalid accesses below call `std::terminate()` in both Debug and Release. No recoverable `Error` is returned.

| Invalid operation | Required condition |
| --- | --- |
| `value()` on failure | A successful, unconsumed result. |
| `take()` on failure | A successful, unconsumed result. |
| `error()` on success | A failed result. |
| `value()` after `take()` or rvalue `value()` | The successful value must still be available. |
| A second `take()` | A successful value may be consumed once. |
| `Result<void>::error()` on success | A failed `Result<void>`. |

```text
Operational failure → Result holds Error → caller may recover
Contract violation  → invalid access      → process termination
```

The status check alone does not protect against using an already consumed value. Organize code so ownership transfer has one clear point; do not try to catch contract violations as exceptions. The public API does not promise a particular diagnostic string, signal or exit code after termination. The Result tests exercise these paths in separate processes with a test-specific terminate handler. Never run an invalid-access example as part of ordinary application flow.

### Isolated test observations {#contract-violations--isolated-test-observations}

The [Vix 3.0.2 fault fixture](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/standard/tests/result_fault_test.cpp) installs a terminate handler that exits with code `42`. Compiling it with GCC 13 on Linux x86-64 and running each mode separately produced:

| Mode | Observed exit status |
| --- | ---: |
| `value` on failure | 42 |
| `error` on success | 42 |
| `taken_value` | 42 |
| `second_take` | 42 |

The number `42` belongs to this **test handler**, not to Result's public contract. A production program may terminate with a different diagnostic or process status.

Invalid template arguments and deleted operations instead fail at **compile time**. They are not runtime Result failures. See [exceptions and supported types](/docs/standard/results/#exceptions-and-types) and the [`Result<T>` reference](/docs/reference/standard/types/result/).
