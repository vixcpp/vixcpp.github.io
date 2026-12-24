# vix::tls::peer_closed

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `8`

```cpp
inline constexpr auto peer_closed = vix::ErrorIdentity::define<"vix.tls">(8);
```

The TLS provider observed the peer’s TLS close notification.

## When it is reported

A read can report this identity when the peer has already sent close_notify, and the provider classifies SSL_ERROR_ZERO_RETURN as peer_closed during I/O. The peer’s notification closes its sending direction; it does not by itself prove that the local side has sent its own notification or that the application exchange was complete.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

The peer close_notify was observed, but the local close alert and application-level completion are separate. Finish any application framing checks and call shutdown() if a bidirectional authenticated close is required.

## Platform considerations

A zero-length receive succeeds with zero without reading; it is not evidence of peer_closed.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_closed)
{
    // Handle this TLS failure; see the guidance below.
}
```

Treat further input as finished. Apply the application protocol’s completion rule, then use the supported shutdown operation when local authenticated closure is required.

## Source code

- [Errors.hpp, line 14](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L14) declares the identity.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L346-L372) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1400-L1427) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
