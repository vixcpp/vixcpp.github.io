# vix::tls::peer_identity_mismatch

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `2`

```cpp
inline constexpr auto peer_identity_mismatch = vix::ErrorIdentity::define<"vix.tls">(2);
```

The client handshake failed because the provider reported that the peer certificate did not match the configured DNS name or numeric IP reference identity.

## When it is reported

The network endpoint, SNI name, and expected certificate identity are separate values. A chain trusted by the client does not satisfy the expected-identity check by itself. This identity is returned for the provider’s hostname or IP mismatch classifications; other verification errors use authentication_failed.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

The client did not authenticate the intended service. Retire the channel and correct the trusted reference identity or the deployed certificate. SNI is not a substitute for identity verification.

## Platform considerations

The specific identity comparison is performed by the configured provider; other certificate failures can use authentication_failed.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_identity_mismatch)
{
    // Handle this TLS failure; see the guidance below.
}
```

Check the intended reference identity and certificate identity; do not replace the expected identity with an unverified name merely to complete the handshake.

## Source code

- [Errors.hpp, line 8](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L8) declares the identity.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L376-L389) contains a relevant reporting path.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L158) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
