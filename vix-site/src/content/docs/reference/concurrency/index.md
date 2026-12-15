# Concurrency API reference

All public declarations audited from `<vix/concurrency/ExecutionResource.hpp>` are indexed here. `<vix/concurrency.hpp>` includes this header and adds no public identity. The implementation `detail` namespace is not application API.

- [Public types and their members](/docs/reference/concurrency/types/)
- [Error identities](/docs/reference/concurrency/errors/)

The source revision is `1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`. The installed CLI used for examples reports `vix 3.0.0-dev.127227c`; an installed SDK may differ from the audited source.

## Source code

- [concurrency.hpp: convenience include](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency.hpp)
- [ExecutionResource.hpp: public declaration and inline behavior](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp: native lifecycle and synchronization](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Related documentation

- [Concurrency concepts](/docs/domains/concurrency/)
- [Execution model](/docs/domains/concurrency/execution-model/)
- [Standard completion and cancellation](/docs/standard/completion-cancellation/)
