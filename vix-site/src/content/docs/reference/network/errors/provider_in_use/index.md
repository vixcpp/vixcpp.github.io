# vix::network::provider_in_use

**Header:** `<vix/network/Errors.hpp>` · **Domain:** `vix.network` · **Code:** `20`

```cpp
inline constexpr auto provider_in_use = vix::ErrorIdentity::define<"vix.network">(20);
```

`Provider::shutdown()` found live dependent resources or operations. The provider remains unable to complete orderly shutdown while those dependencies are present. They can include connections, listeners, or operation leases.

## Handling

Observe terminal operations, close owned connections and listeners, and release their handles before retrying shutdown. A successful cancellation request alone does not prove that its operation is complete.

This is a runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/), not a Toolchain diagnostic. Preserve the associated [`Error`](/docs/reference/standard/types/error/) context rather than matching message text.

## Example

Here `provider` is a live Network provider. The failed call does not establish completed shutdown.

```cpp
auto stopped = provider.shutdown();
if (!stopped && stopped.error().identity() == vix::network::provider_in_use)
{
    // Finish operations and release provider-owned resources first.
}
```

## Source code

- [Errors.hpp: public identity](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Errors.hpp#L163)
- [Engine.cpp: operation or native behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/troubleshooting/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
