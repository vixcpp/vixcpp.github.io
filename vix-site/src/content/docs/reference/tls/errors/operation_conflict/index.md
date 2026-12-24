# vix::tls::operation_conflict

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `5`

```cpp
inline constexpr auto operation_conflict = vix::ErrorIdentity::define<"vix.tls">(5);
```

A requested TLS operation conflicts with an active operation or the channel’s lifecycle phase.

## When it is reported

The channel rejects a second handshake, overlapping reads, overlapping writes, and shutdown while a stream operation is active. The provider can also reject an operation attempted in an incompatible internal phase. An independent read and write may progress together under the channel contract, but this does not permit unrestricted concurrent mutation or destruction.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

The conflicting operation is refused; the active operation still needs its terminal completion. Coordinate per-direction calls and lifecycle transitions before retrying. This error alone does not certify the state of the active operation.

## Platform considerations

Concurrency with move, destruction or mutable application buffers needs synchronization even when one read and one write are allowed together.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::operation_conflict)
{
    // Handle this TLS failure; see the guidance below.
}
```

Coordinate operations on the same channel: complete the handshake first, allow at most one active read and one active write, and begin shutdown after both finish.

## Source code

- [Errors.hpp, line 11](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L11) declares the identity.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1350-L1548) contains a relevant reporting path.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L155-L192) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
