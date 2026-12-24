# vix::tls::protocol_failure

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `3`

```cpp
inline constexpr auto protocol_failure = vix::ErrorIdentity::define<"vix.tls">(3);
```

The TLS provider classified a handshake, record-processing, or shutdown problem as a protocol failure.

## When it is reported

This identity does not identify a single wire-level cause. The current provider maps an SSL_ERROR_SSL outcome to this identity when no certificate-verification classification applies. Shutdown can also report it when the provider observes an incompatible close state. A failed handshake or protocol operation has not established or preserved a successful secure exchange.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

The current exchange is not a usable authenticated stream after this failure. Retire the channel; do not interpret previously transmitted bytes as a complete application transaction without its framing and acknowledgments.

## Platform considerations

The provider classifies protocol errors; this identity is not a stable mapping of every TLS alert or native error.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::protocol_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Retire the affected channel, preserve the error context, and inspect protocol compatibility and the peer’s behavior before establishing a new channel.

## Source code

- [Errors.hpp, line 9](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L9) declares the identity.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L346-L389) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L1270-L1292) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
