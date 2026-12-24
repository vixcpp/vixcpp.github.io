# Concurrency API reference

The public declarations in `<vix/concurrency/ExecutionResource.hpp>` are indexed here. `<vix/concurrency.hpp>` includes this header and adds no public identity. The implementation `detail` namespace is not application API.

- [Public types and their members](/docs/reference/concurrency/types/)
- [Error identities](/docs/reference/concurrency/errors/)

This reference describes the public API in Vix 3.0.2.

## Source code

- [concurrency.hpp: convenience include](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency.hpp)
- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
