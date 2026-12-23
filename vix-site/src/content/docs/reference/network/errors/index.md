# Network error identities

These 21 identities are the public Network runtime errors: two address-validation identities in `Address.hpp` and 19 operation identities in `Errors.hpp`. They may be reported by a preparation `Result` or by an asynchronous `Completion` with failure status. A `Completion` can instead be cancelled, and a TCP read into a nonempty buffer can succeed with zero bytes at ordinary end-of-stream.

| Identity | Scope |
| --- | --- |
| [`invalid_address`](/docs/reference/network/errors/invalid_address/) | Numeric IP text or IPv6 scope is invalid; Address::parse does not resolve hostnames. |
| [`invalid_port`](/docs/reference/network/errors/invalid_port/) | Endpoint port exceeds 65535, or a connect operation targets port zero. |
| [`resource_exhausted`](/docs/reference/network/errors/resource_exhausted/) | A socket, reactor, worker or related operation resource could not be allocated. |
| [`io_failure`](/docs/reference/network/errors/io_failure/) | A native network or reactor operation failed without a narrower transport classification. |
| [`close_failed`](/docs/reference/network/errors/close_failed/) | Native socket closure failed. |
| [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) | Provider shutdown found live operations or resource leases. |
| [`timed_out`](/docs/reference/network/errors/timed_out/) | An operation deadline expired or the native socket layer reported a timeout. |
| [`provider_stopped`](/docs/reference/network/errors/provider_stopped/) | An operation or runner was used after its provider stopped or had no lifecycle authority. |
| [`permission_denied`](/docs/reference/network/errors/permission_denied/) | The OS denied a network action. |
| [`address_unavailable`](/docs/reference/network/errors/address_unavailable/) | A selected local address cannot be used on the host. |
| [`unsupported`](/docs/reference/network/errors/unsupported/) | The selected platform or provider mode does not implement the requested capability. |
| [`connection_refused`](/docs/reference/network/errors/connection_refused/) | The target actively refused connection establishment. |
| [`connection_reset`](/docs/reference/network/errors/connection_reset/) | The transport was reset during communication. |
| [`connection_aborted`](/docs/reference/network/errors/connection_aborted/) | The native transport aborted a pending or active connection. |
| [`network_unreachable`](/docs/reference/network/errors/network_unreachable/) | The OS reports no route to the target network. |
| [`host_unreachable`](/docs/reference/network/errors/host_unreachable/) | The OS reports the selected host unreachable. |
| [`peer_closed`](/docs/reference/network/errors/peer_closed/) | An operation uses a closed connection or listener, or native transport reports closure. |
| [`operation_in_progress`](/docs/reference/network/errors/operation_in_progress/) | An operation conflicts with active I/O, thread affinity, polling, or runner reentrancy. |
| [`write_shutdown`](/docs/reference/network/errors/write_shutdown/) | A send starts after local write shutdown. |
| [`address_in_use`](/docs/reference/network/errors/address_in_use/) | A bind conflicts with an existing local address and port. |
| [`transport_owned`](/docs/reference/network/errors/transport_owned/) | A higher-level private transport lease owns the TCP resource. |

An error identity classifies the failure; its message supplies operation-specific context. A failed send or timed-out operation can have made partial progress. Consult the affected operation's contract before deciding whether to retry or release its resources.

## Example

In this fragment, `completion` is the result of an awaited TCP operation:

```cpp
if (completion.status() == vix::CompletionStatus::Failure)
{
    const vix::Error &error = completion.error();

    if (error.identity() == vix::network::timed_out)
    {
        // Account for possible partial progress before retrying.
    }
}
```

## Source code

- [Errors.hpp: public declaration](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp)
- [Address.hpp: address-validation identities](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Address.hpp#L50)
- [Network.cpp: public operation implementations](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)
- [Engine.cpp: operation progression and shutdown](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/operation-outcomes/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
