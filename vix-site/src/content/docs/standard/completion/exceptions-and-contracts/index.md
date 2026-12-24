## Completion exceptions and contracts {#exceptions-and-contracts}

Four different events require different handling: an operational Failure stores [`Error`](/docs/reference/standard/types/error/); a C++ exception may propagate while constructing or moving `T`; invalid access violates Completion's programming contract; and a compilation diagnostic rejects an unsupported expression or type. None is interchangeable with another. Completion does not catch arbitrary exceptions or convert them into Failure.

### Access matrix {#exceptions-and-contracts--access-matrix}

| Member | Success, available | Success, consumed | Failure | Cancelled |
| --- | --- | --- | --- | --- |
| `status()` | Yes | Yes | Yes | Yes |
| `value()` | Yes | No | No | No |
| `take()` | Yes | No | No | No |
| `error()` | No | No | Yes | No |

Wrong-state `value()`, `take()`, or `error()`, and repeated access to a consumed value, call the internal contract-violation path and terminate the process. These are not recoverable Completion failures. This includes the corresponding rvalue overloads. `Completion<void>` has no `value()` or `take()`; its `error()` is valid only for Failure. Test termination paths in separate child processes, not inside the normal example sequence. The runtime's diagnostic text and exit status may differ between systems.

### An exception during transfer {#exceptions-and-contracts--an-exception-during-transfer}

`take()` sets the consumption flag **before** it asks `T` to move. If `T`'s move constructor throws, the exception can propagate, the terminal status remains Success, and another `take()` violates the contract. The application must not treat this as a new Failure. If recoverable transfer matters, choose a suitable `T` and design the operation around its exception guarantees.

Copying a Completion copies the active alternative and the consumption flag. A copy of a consumed Completion remains consumed. Moving a Completion invokes the active alternative's move constructor and transfers the flag into the destination; it is not equivalent to `take()`. Do not assume a moved-from source becomes Cancelled or that its payload is empty. Inspect the destination, then destroy or reinitialize the source through a separate object. Assignment is deleted.

The move constructor is conditionally `noexcept` according to the underlying `std::variant`. `take()` is conditionally `noexcept` according to `T`'s move constructor. Other constructors may invoke `T` or Error construction and can have their own exception behavior. The [API reference](/docs/reference/standard/types/completion/) records exact signatures.

### Compile-time restrictions {#exceptions-and-contracts--compile-time-restrictions}

`Completion<T>` rejects references, cv-qualified values, arrays, `Error`, and `void` in the primary template. Use the `void` specialization for no-value success. The type has no default constructor, no assignment, and no boolean conversion. Some operations, such as copying a Completion containing a move-only `T`, are unavailable because of the stored type. Absence of a `static_assert` for another type does not by itself guarantee every constructor or operation will compile.
