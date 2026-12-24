## Operation outcomes and partial progress {#operation-outcomes}

A Network operation has two levels of outcome when used with `run()`: the outer `Result` says whether the runner could observe the operation, and the inner [`Completion<T>`](/docs/reference/standard/types/completion/) says whether the Network operation succeeded, failed or was cancelled. Coroutine code obtains the same completion through `co_await`. Check the outer value before reading the completion. Network errors are runtime `vix.network` identities, not Toolchain diagnostic codes.

| Boundary | Observable value | What it establishes |
| --- | --- | --- |
| Address or endpoint construction | `Result<Address>` or `Result<Endpoint>` | The numeric value passed validation. No network resource exists. |
| Provider creation, listen, close, shutdown | `Result<T>` | A synchronous setup or lifecycle operation completed or returned an error. |
| `run(provider, Operation<T>)` | `Result<Completion<T>>` | Runner admission and observation succeeded; inspect the completion separately. |
| `co_await Operation<T>` | `Completion<T>` | One asynchronous operation terminalized; inspect status before value or error. |
| Successful `receive()` | `Completion<size_t>` | Exactly the returned number of bytes were written into the supplied span; zero has EOF meaning only for nonempty spans. |
| Successful `send()` | `Completion<void>` | Every supplied byte was accepted by the local socket, with no remote processing guarantee. |

Native socket errors are classified where supported as `connection_refused`, `connection_reset`, `network_unreachable`, `address_in_use` and other identities in the [error reference](/docs/reference/network/errors/). Preserve the `Error` and its context. OS error wording and classification can vary; a failed network operation does not automatically emit a CLI diagnostic.

For a connection already established on `provider`, a receive must keep its buffer alive until the completion is observed. The returned count identifies the bytes the application may inspect:

```cpp
std::array<std::byte, 1024> buffer{};
auto observed = vix::network::run(provider, connection.receive(buffer));
if (!observed || observed.value().status() != vix::CompletionStatus::Success)
{
    return;
}

const std::size_t count = observed.value().value();
// Inspect buffer[0] through buffer[count - 1] when count is nonzero.
// A zero count with this nonempty buffer indicates receive-side EOF.
```

The error and cancelled branches require their own policy. `count` is a byte count, not an application message count; a short successful receive does not establish EOF.

If send terminates unsuccessfully, some bytes may already have crossed the local socket boundary. The completion carries no byte count for that partial progress. A failed receive may also have interacted with the socket; do not treat a generic retry as a transaction. Application protocol design determines whether and how a request can be repeated.

### Operation lifecycle {#operation-outcomes--operation-lifecycle}

```text
create Operation<T> --move into run()/co_await--> start
                                               |
                          native progress, cancellation or deadline
                                               |
                               one terminal Completion<T>
                                               |
                              observe, then release borrowed memory
```

Creating an operation does not start its socket action. The start can complete immediately, so a coroutine is not guaranteed to suspend. Once started, the operation has one consumer and must reach a terminal completion before its awaiting frame is destroyed. A completion reports the selected terminal outcome; it does not report a full history of intermediate socket progress. If a provider stops making progress, neither an elapsed deadline nor a requested cancellation alone retires borrowed buffers.

| Status | Meaning | Next action |
| --- | --- | --- |
| `Success` | The particular operation reached its success boundary. For send, all supplied bytes were accepted locally; for receive, inspect the returned count. | Continue according to the application protocol. |
| `Failure` | Inspect the contained `Error`, such as [`timed_out`](/docs/reference/network/errors/timed_out/) or a mapped native failure. | Decide whether the resource remains useful; do not assume a retry is harmless. |
| `Cancelled` | A requested cancellation won the operation's terminal arbitration. | Observe completion before reusing buffers; already accepted bytes are not retracted. |
