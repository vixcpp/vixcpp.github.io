# vix::tls::backend_failure

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `9`

```cpp
inline constexpr auto backend_failure = vix::ErrorIdentity::define<"vix.tls">(9);
```

The TLS provider or its Vix integration failed without a narrower public classification.

## When it is reported

Examples in the current implementation include provider context or session creation failure, BIO setup failure, and failures while allocating operation state. The identity does not imply that a certificate was rejected. The precise provider condition is not encoded in this identity, so retain the accompanying Error message for diagnosis.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

This identity does not establish successful authentication or closure. If it occurs after a channel operation has entered the provider, retire the channel; retain the Error context without logging secrets.

## Platform considerations

Provider setup, entropy, allocation and session failures can vary by host and OpenSSL build. No universal native error mapping is promised.

## Example

In a function handling a failed `vix::Result<T>` from TLS configuration or channel creation, `result` denotes that result:

```cpp
if (!result && result.error().identity() == vix::tls::backend_failure)
{
    // Handle this TLS failure; see the guidance below.
}
```

Retire a channel whose protocol operation failed and examine the reported context and provider availability before retrying with a fresh channel.

## Source code

- [Errors.hpp, line 15](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L15) declares the identity.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L134-L143) contains a relevant reporting path.
- [OpenSslDriver.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/OpenSslDriver.cpp#L63-L105) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
