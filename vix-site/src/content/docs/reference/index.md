# Reference

The public headers in a matching Vix.cpp SDK define the exact callable interface for that distribution. The guides below explain the contracts behind those declarations. They are organized by the header groups that actually ship with the released SDK; Standard and Files also have symbol-level references; other Domains remain at guide depth.

- [Standard programming model](/docs/standard/) and [Standard API reference](/docs/reference/standard/)
- [Files Domain](/docs/domains/files/) and [Files API reference](/docs/reference/files/)
- [Process](/docs/domains/process/)
- [Network](/docs/domains/network/)
- [Concurrency](/docs/domains/concurrency/)
- [TLS](/docs/domains/tls/)
- [HTTP](/docs/domains/http/)

The Standard exposes results, errors, completion, cancellation, deadlines, clocks, input, output, and argument access through `<vix/*.hpp>` headers. Files, Process, Network, Concurrency, TLS, and HTTP are separate header groups under `<vix/<domain>/...>`. The HTTP headers include the HTTP and HTTPS compositions. Import only the capability your target needs, and use a version-matched SDK for the precise overloads and error identities.

The [documentation coverage inventory](/docs/reference/coverage/) maps every released public header to its maintained guide and records where individual declarations still need deeper documentation. It is deliberately explicit about partial coverage rather than implying that a Domain overview documents every overload.
