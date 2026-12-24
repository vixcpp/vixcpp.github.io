# vix::tls::channel_closed

**Header:** `<vix/tls/Errors.hpp>`

**Namespace:** `vix::tls`

**Error domain:** `vix.tls`

**Code:** `7`

```cpp
inline constexpr auto channel_closed = vix::ErrorIdentity::define<"vix.tls">(7);
```

The TLS channel or its transport is unavailable for the requested operation.

## When it is reported

A read, write, or shutdown submitted before the handshake completes, after channel invalidation, or after shutdown begins can report this identity. The channel may also report it when its transport lease is empty. It is a local operation-state outcome; it does not establish whether the peer received earlier application data.

This is a runtime error identity, not a Toolchain diagnostic. Check a `Completion` status before accessing its error; cancellation is a distinct status. An operation deadline may instead report the Network [`timed_out`](/docs/reference/network/errors/timed_out/) identity. The error identity does not by itself confirm that a TLS close notification was exchanged.

## Security considerations and response

The requested stream operation cannot proceed. If the handshake never succeeded, establish a fresh authenticated channel; after invalidation or shutdown, do not reuse this handle for application data.

## Platform considerations

A moved-from TlsChannel permits destruction, assignment and close() only; other calls violate its public use restriction.

## Example

After awaiting a TLS operation, `outcome` denotes its `vix::Completion<T>` result:

```cpp
if (outcome.status() == vix::CompletionStatus::Failure &&
    outcome.error().identity() == vix::tls::channel_closed)
{
    // Handle this TLS failure; see the guidance below.
}
```

Do not reuse the unavailable channel for an application exchange. Finish observing outstanding operations and establish a new authenticated channel if more communication is required.

## Source code

- [Errors.hpp, line 13](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/include/vix/tls/Errors.hpp#L13) declares the identity.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1268-L1282) contains a relevant reporting path.
- [PrivateChannel.cpp](https://github.com/vixcpp/vix/blob/bcb5c5c453a1241ae8b1f558b215b81fe643ca05/domains/tls/src/PrivateChannel.cpp#L1390-L1534) contains another relevant reporting or classification path.

## Related documentation

- [TLS error identities](/docs/reference/tls/errors/)
- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [Standard results and errors](/docs/standard/results-errors/)
- [TLS channel](/docs/reference/tls/types/tlschannel/)
