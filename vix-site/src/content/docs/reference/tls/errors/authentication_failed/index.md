# vix::tls::authentication_failed

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `1`

```cpp
inline constexpr auto authentication_failed = vix::ErrorIdentity::define<"vix.tls">(1);
```

The TLS provider rejected peer certificate verification during a client handshake. The public classification covers verification failures other than a specifically classified DNS or IP reference identity mismatch.

## When it is reported

This can arise when the certificate chain cannot be verified against the configured trust roots or the provider rejects another certificate property. The handshake has not established an authenticated channel. Inspect the configured trust source and peer certificate chain; retain the error context. Do not continue with unauthenticated or plaintext communication as a fallback.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

No authenticated channel exists. Reject application data and retire the failed channel. Verify the independently selected CA, certificate validity and chain; never disable verification to make this connection pass.

## Platform considerations

A verification failure can reflect different provider checks. The public identity does not promise a one-to-one mapping to an OpenSSL or operating-system error.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::authentication_failed)
{
    // Handle this TLS failure; see the guidance below.
}
```

Do not use the channel for application data; correct trust or certificate configuration before a new attempt.

## Source code

- [Errors.hpp, line 7](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/Errors.hpp#L7) declares the identity.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L294-L305) contains a relevant reporting path.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/src/OpenSslDriver.cpp#L376-L389) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
