# vix::tls::transport_failure

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `11`

```cpp
inline constexpr auto transport_failure = vix::ErrorIdentity::define<"vix.tls">(11);
```

A claimed Network TCP transport could not be attached to a TLS channel.

## When it is reported

Channel construction returns this identity when the claimed transport cannot be attached. A failure to claim the transport can instead preserve a Network error identity. A successful network connection alone does not establish a TLS session. The returned result contains no usable TLS channel.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

Channel creation produced no usable TLS channel. A transport may have been claimed before attachment failed; do not assume the moved TcpConnection is still usable. Re-establish TCP before another TLS attempt.

## Platform considerations

Native claim failures can retain Network error identities instead. Do not substitute this TLS identity for every transport failure.

## Example

In a function handling a failed `vix::Result<T>` from TLS configuration or channel creation, `result` denotes that result:

```cpp
if (!result && result.error().identity() == vix::tls::transport_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Inspect the transport state and the returned error context, then establish a new channel with an eligible transport. Do not read plaintext from a transport whose ownership has been transferred.

## Source code

- [Errors.hpp, line 17](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L17) declares the identity.
- [TlsChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/TlsChannel.cpp#L12-L69) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/PrivateChannel.cpp#L1268-L1292) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
