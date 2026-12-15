# Troubleshooting

Network failures can be returned by a synchronous `Result`, placed in an asynchronous `Completion`, or arise as an application-level protocol error. A contract violation, such as abandoning an incomplete started awaiter or starting a second same-direction operation, can terminate the process rather than produce an `Error`. A missing CLI diagnostic is not proof of a correct networking program.

| Symptom | What it can mean | Response |
| --- | --- | --- |
| Address or endpoint construction fails | Text is not a supported numeric IP address, or port exceeds 65535. | Use numeric input and check [`invalid_address`](/docs/reference/network/errors/invalid_address/) or [`invalid_port`](/docs/reference/network/errors/invalid_port/). |
| `listen()` fails | Bind address is occupied, unavailable, or permission is denied; backlog can also be invalid. | Inspect the returned identity and OS context; use a controlled local address and port zero when a fixed port is unnecessary. |
| `connect()` does not succeed | The destination can refuse, be unreachable, time out, or reject port zero. | Check the operation completion; do not treat successful parsing as connectivity. |
| Connection succeeds but no bytes arrive | A receive waits for peer data or EOF; the peer may be idle. | Establish a protocol deadline or cancellation policy and keep the provider progressing. |
| Receive returns fewer bytes than requested | TCP is a byte stream and readiness is not a message boundary. | Retain partial data and parse incrementally until a complete application record exists. |
| Receive returns zero | An empty span means no request; a nonempty span means EOF in the read direction. | Inspect the span size and decide whether a half-close or complete close is appropriate. |
| Send times out or is cancelled | A prefix may already have been accepted by the local socket. | Do not blindly resend; use application-level sequence or idempotency rules if retries are needed. |
| `close()` reports `operation_in_progress` | A send, receive or accept still owns the relevant resource. | Let it terminalize through progress, cancellation or deadline, then close. |
| `shutdown()` reports `provider_in_use` | A listener, connection or operation still depends on the provider. | Retire operations and close resources before retrying shutdown. |
| Cooperative operation appears stalled | No owner-thread poll or `run()` turn is driving the provider. | Call `poll()` as required and respect its thread and reentrancy restrictions. |
| Memory or sockets grow | Application admission, framing or output accumulation is unbounded. | Set explicit per-peer and total limits and ensure cleanup paths run after failure. |

The [address example](/docs/domains/network/addresses-and-endpoints/) verifies two validation identities; the [deadline example](/docs/domains/network/cancellation-and-deadlines/) verifies `timed_out` and `provider_in_use` without depending on incidental OS error text. Preserve errors and completion status when diagnosing other cases. A connection object can be locally valid while the peer has already failed; the next transfer is the point at which that failure may become observable.

## Source code

- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp) — launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp) — stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp) — connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp) — readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
