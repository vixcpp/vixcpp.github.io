# Network enumerations

The public Network address family enum distinguishes numeric IPv4 and IPv6 values. It does not create an operating-system socket or prove that a particular address family is enabled on the host.

- [`AddressFamily`](/docs/reference/network/enums/addressfamily/): numeric IP family.

## Source code

- [Address.hpp: enum declaration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp#L76)
- [Address.cpp: numeric parsing and formatting](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp)

## Related documentation

- [Network concepts](/docs/domains/network/addresses-and-endpoints/)
- [Network API reference](/docs/reference/network/)
- [Standard results and errors](/docs/standard/results-errors/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
