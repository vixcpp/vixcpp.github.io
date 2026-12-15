# vix::network::connection_refused

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `26`

```cpp
inline constexpr auto connection_refused = vix::ErrorIdentity::define<"vix.network">(26);
```

The destination actively refused an outgoing TCP connection attempt. This is an operation failure after a numeric endpoint was selected; it is distinct from address parsing, routing failure, or a deadline expiring without a connection.

## Handling

Check the destination address and port and whether the intended peer is listening. A later attempt may succeed if the peer becomes available, but the identity alone does not establish when or whether that will happen.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the accompanying [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the result of an awaited `Provider::connect()` operation.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::connection_refused)
{
    // Report that this connection attempt was refused.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L299)
- [PosixSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/PosixSocket.cpp)
- [WindowsSocket.cpp: native or operation behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/WindowsSocket.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
