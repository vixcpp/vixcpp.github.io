# vix::network::write_shutdown

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `33`

```cpp
inline constexpr auto write_shutdown = vix::ErrorIdentity::define<"vix.network">(33);
```

A send started after `TcpConnection::shutdown_write()` had shut down the local write direction. Half-closing writes does not necessarily stop reads from the peer. This identity is distinct from a remote reset or a closed whole connection.

## Handling

Do not submit more sends on that connection. Continue permitted receives if the application protocol requires them, or establish a new connection for further sending. The send operation that reports this identity did not reopen the write direction.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `completion` is the outcome of an awaited `TcpConnection::send()` operation.

```cpp
if (completion.status() == vix::CompletionStatus::Failure &&
    completion.error().identity() == vix::network::write_shutdown)
{
    // Stop sending on this half-closed connection.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/include/vix/network/Errors.hpp#L458)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/network/src/Network.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
