# vix::tls::peer_truncated

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `4`

```cpp
inline constexpr auto peer_truncated = vix::ErrorIdentity::define<"vix.tls">(4);
```

The underlying transport ended during a TLS handshake or before the required TLS close notification was observed.

## When it is reported

An ordinary TCP end-of-stream is not proof of authenticated TLS closure. This identity can be reported while the handshake, read, write, or shutdown operation needs further TLS protocol progress. Application data may already have been transferred before the failure; the identity alone does not provide an application message boundary.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

No authenticated peer close alert was established. Treat an incomplete frame as incomplete and retire the channel. A preceding successful read does not turn the later TCP closure into authenticated shutdown.

## Platform considerations

TCP FIN and reset can be normalized at the TLS boundary; their native identities are not a portable substitute for this classification.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::peer_truncated)
{
    // Handle this TLS failure; see the guidance below.
}
```

Treat an incomplete application exchange as incomplete, retain any already observed progress, and release the channel after the operation has completed.

## Source code

- [Errors.hpp, line 10](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L10) declares the identity.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L600-L627) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L810-L850) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
