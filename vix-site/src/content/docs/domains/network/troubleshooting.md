## Troubleshooting {#troubleshooting}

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

The [address example](/docs/domains/network/#addresses-and-endpoints) verifies two validation identities; the [deadline example](/docs/domains/network/#cancellation-and-deadlines) verifies `timed_out` and `provider_in_use` without depending on incidental OS error text. Preserve errors and completion status when diagnosing other cases. A connection object can be locally valid while the peer has already failed; the next transfer is the point at which that failure may become observable.

### Identify the failing boundary {#troubleshooting--identify-the-failing-boundary}

First determine whether the call returned a synchronous [`Result`](/docs/reference/standard/types/result/) or an asynchronous [`Completion`](/docs/reference/standard/types/completion/). For [`run()`](/docs/reference/network/functions/run/), inspect the outer result before the completion. Preserve the [`Error`](/docs/reference/standard/types/error/) identity and context. Then compare the phase of failure with the table below; a successful TCP connection does not prove that the application protocol succeeded.

| Symptom and identity | Check | Appropriate response |
| --- | --- | --- |
| Bind fails with [`address_in_use`](/docs/reference/network/errors/address_in_use/) or [`address_unavailable`](/docs/reference/network/errors/address_unavailable/) | Inspect the chosen local address, port and live listeners; verify the interface exists. | Release a conflicting listener or choose a valid interface. Use port zero when a fixed port is unnecessary. |
| Connection fails with [`connection_refused`](/docs/reference/network/errors/connection_refused/), [`network_unreachable`](/docs/reference/network/errors/network_unreachable/) or [`host_unreachable`](/docs/reference/network/errors/host_unreachable/) | Verify destination address, port, route and that the intended service is listening. | Correct the endpoint or deployment. A repeated attempt needs an application retry policy. |
| Transfer reports [`connection_reset`](/docs/reference/network/errors/connection_reset/), [`connection_aborted`](/docs/reference/network/errors/connection_aborted/) or [`peer_closed`](/docs/reference/network/errors/peer_closed/) | Inspect which operation failed and whether the peer closed or failed earlier. | Discard an incomplete record; decide at protocol level whether a new connection is appropriate. |
| Send reports [`write_shutdown`](/docs/reference/network/errors/write_shutdown/) | Verify whether local [`shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) was already called. | Do not send again on that connection; create a new exchange if the protocol requires it. |
| Start or close reports [`operation_in_progress`](/docs/reference/network/errors/operation_in_progress/) | Check same-direction send/receive, active accept, cooperative thread affinity and provider reentrancy. | Observe the active operation before reusing or closing the resource. A true contract violation may terminate rather than return this identity. |
| Operation reports [`provider_stopped`](/docs/reference/network/errors/provider_stopped/) or shutdown reports [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) | Check whether the provider was stopped, or whether a connection, listener or operation still depends on it. | Do not submit to a stopped provider; retire dependencies before shutdown. |
| TCP operation reports [`transport_owned`](/docs/reference/network/errors/transport_owned/) | Check whether a higher transport layer has claimed the connection. | Use that transport's API; do not concurrently operate on its underlying TCP connection. |
| Operation fails with [`timed_out`](/docs/reference/network/errors/timed_out/) | Check the absolute deadline and whether cooperative progression was driven. | Distinguish expiry from cancellation; observe terminal completion before releasing buffers. |
| Resource creation reports [`resource_exhausted`](/docs/reference/network/errors/resource_exhausted/) | Inspect connection count, open sockets, buffers and OS limits. | Apply admission and memory limits; close idle resources. Do not assume immediate retry succeeds. |

If the error is a Toolchain build or link diagnostic rather than a `vix.network` identity, check the [Network SDK component](/docs/domains/network/) in [`vix.toml`](/docs/toolchain/manifests/vix-toml/) and consult [Toolchain diagnostics](/docs/diagnostics/). A TCP `receive()` returning fewer bytes than expected is not necessarily an error; [framing](/docs/domains/network/#streams-and-framing) determines when a record is complete.
