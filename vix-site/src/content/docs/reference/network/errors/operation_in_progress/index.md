# vix::network::operation_in_progress

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `32`

```cpp
inline constexpr auto operation_in_progress = vix::ErrorIdentity::define<"vix.network">(32);
```

The requested Network operation conflicts with current resource or execution state. Examples include closing a connection while I/O remains active, starting another write on a connection with an active write, polling a cooperative provider reentrantly, or using a cooperative resource from the wrong thread. The error does not authorize arbitrary concurrent use of the object; some lifetime violations can terminate the process.

## Handling

Finish and observe the active operation, then retry only from a permitted context. Do not use a sleep delay as a substitute for completion. Check the particular provider, connection, or listener contract to determine which operations may overlap.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `connection` is an owned TCP connection. `close()` can report a conflict without closing it.

```cpp
auto closed = connection.close();
if (!closed && closed.error().identity() == vix::network::operation_in_progress)
{
    // Observe active I/O completion before closing again.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L435)
- [Network.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
