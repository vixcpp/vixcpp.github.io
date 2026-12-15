# vix::tls::backend_failure

**Header:** `<vix/tls/Errors.hpp>` · **Domain:** `vix.tls` · **Code:** `9`

```cpp
inline constexpr auto backend_failure = vix::ErrorIdentity::define<"vix.tls">(9);
```

OpenSSL or its integration failed without a narrower public classification.

## Handling

Preserve context and retire a channel that entered a failed protocol state.

This is a runtime `ErrorIdentity`, not a Toolchain diagnostic. A `Completion` may instead report cancellation, and operation deadlines use Network's `timed_out` identity. Preserve the error context rather than matching message text. Do not treat an authentication failure as permission to continue with plaintext.

## Source code

- [Errors.hpp — public declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/include/vix/tls/Errors.hpp)
- [OpenSSL classification](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/OpenSslDriver.cpp)
- [Channel operation handling](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/PrivateChannel.cpp)

## Related documentation

- [TLS troubleshooting](/docs/domains/tls/troubleshooting/)
- [TLS API reference](/docs/reference/tls/)
- [Standard errors](/docs/standard/results-errors/)

## Specifications and external references

- [OpenSSL 3.5 documentation](https://docs.openssl.org/3.5/) — provider behavior behind this classification.
