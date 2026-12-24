# vix::tls::resource_limit

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `6`

```cpp
inline constexpr auto resource_limit = vix::ErrorIdentity::define<"vix.tls">(6);
```

A TLS configuration, channel, or provider allocation could not be satisfied, or a bounded TLS buffer limit was reached.

## When it is reported

Configuration and channel construction convert selected allocation failures to this identity. The TLS driver also uses it for a bounded buffer failure. This identity does not specify a universal process-wide or per-session memory cap. A failure can occur before secure communication begins or during a channel operation, depending on where it is returned.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

A rejected oversized send has not entered the TLS engine and the channel can remain usable if no other failure occurs. Other allocation failures may happen at configuration, channel creation or operation time; inspect the layer before retrying with a bounded size.

## Platform considerations

The 32 KiB send limit is per nonempty operation, not a process-wide memory ceiling. OpenSSL and application allocations have separate costs.

## Example

In a function handling a failed `vix::Result<T>` from TLS configuration or channel creation, `result` denotes that result:

```cpp
if (!result && result.error().identity() == vix::tls::resource_limit)
{
    // Handle this TLS failure; see the guidance below.
}
```

Reduce the size or number of concurrent operations where applicable, release unused resources, and preserve the error context. Do not blindly retry an interrupted application message.

## Source code

- [Errors.hpp, line 12](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L12) declares the identity.
- [TlsConfig.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/TlsConfig.cpp#L152-L205) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1270-L1292) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
