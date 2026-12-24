# vix::tls::invalid_configuration

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `10`

```cpp
inline constexpr auto invalid_configuration = vix::ErrorIdentity::define<"vix.tls">(10);
```

TLS options or supplied credential material failed validation or loading.

## When it is reported

Client configuration requires a valid expected DNS or IP identity and a usable trust source. The configured version range must be valid. Server configuration requires a readable certificate chain and matching private key. The current implementation also reports failure to load configured trust roots or a CA file under this identity. Construction has not produced a usable configuration.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

No configuration was created. Correct the input or credentials, then create a new configuration; do not bypass chain or identity verification. A successful configuration still does not authenticate a peer.

## Platform considerations

OpenSSL default verify paths and credential-file availability vary by deployment. A failure to load them is not proof that the peer certificate is invalid.

## Example

In a function handling a failed `vix::Result<T>` from TLS configuration or channel creation, `result` denotes that result:

```cpp
if (!result && result.error().identity() == vix::tls::invalid_configuration)
{
    // Handle this TLS failure; see the guidance below.
}
```

Correct the identity, trust source, version bounds, certificate chain, or key material indicated by the Error context. Do not weaken verification to make creation succeed.

## Source code

- [Errors.hpp, line 16](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L16) declares the identity.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L117-L149) contains a relevant reporting path.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L171-L195) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
