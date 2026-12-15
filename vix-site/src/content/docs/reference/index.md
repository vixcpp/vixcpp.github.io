# Reference

The public headers in a matching Vix.cpp SDK define the exact callable interface for that distribution. The guides below explain the contracts behind those declarations. They are organized by the header groups that actually ship with the released SDK. Standard, Files, Process, Network, Concurrency, TLS, and HTTP have symbol-level references.

- [Standard programming model](/docs/standard/) and [Standard API reference](/docs/reference/standard/)
- [Files Domain](/docs/domains/files/) and [Files API reference](/docs/reference/files/)
- [Process](/docs/domains/process/) and [Process API reference](/docs/reference/process/)
- [Network](/docs/domains/network/) and [Network API reference](/docs/reference/network/)
- [Concurrency](/docs/domains/concurrency/) and [Concurrency API reference](/docs/reference/concurrency/)
- [TLS Domain](/docs/domains/tls/) and [TLS API reference](/docs/reference/tls/)
- [HTTP Domain](/docs/domains/http/) and [HTTP API reference](/docs/reference/http/)

The Standard exposes results, errors, completion, cancellation, deadlines, clocks, input, output, and argument access through `<vix/*.hpp>` headers. Files, Process, Network, Concurrency, TLS, and HTTP are separate header groups under `<vix/<domain>/...>`. The HTTP headers include the HTTP and HTTPS compositions. Import only the capability your target needs, and use a version-matched SDK for the precise overloads and error identities.

The [documentation coverage inventory](/docs/reference/coverage/) maps released public headers and identities to their maintained references. It records gaps explicitly. The matching installed CLI and SDK revision matters when compiling an example; the source links on individual pages point to the audited revision.

## Source code

- [Standard public headers](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix) define the common result, error, completion, time, input, and output interfaces.
- [Domain public headers](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains) contain the separate Files, Process, Network, Concurrency, TLS, and HTTP interfaces.

## Related documentation

- [Documentation coverage](/docs/reference/coverage/)
- [Specifications](/docs/specifications/)
- [Platforms](/docs/platforms/)
