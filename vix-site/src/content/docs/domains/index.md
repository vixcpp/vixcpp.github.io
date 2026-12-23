# Domains

A Vix Domain is a coherent set of C++ interfaces for one native software capability. It defines its operations, resources, errors and support boundary. A Domain uses concepts from the [Standard](/docs/standard/) where they fit; it does not impose an application framework.

A compiler, CLI tool, library, system application or network service can select the capabilities it needs. Files, for example, returns [`Result`](/docs/reference/standard/types/result/) and [`Error`](/docs/reference/standard/types/error/) for synchronous operations. Concurrency uses [`Completion`](/docs/reference/standard/types/completion/) for terminal work outcomes. The presence of cancellation and deadlines in the Standard does not mean every Domain operation accepts them.

## Choose a capability

| Domain | Responsibility | Guides | API |
| --- | --- | --- | --- |
| Files | Paths, files, directories and filesystem metadata; synchronous operations. | [Files](/docs/domains/files/) | [Files reference](/docs/reference/files/) |
| Process | Launching and observing native child processes and their streams. | [Process](/docs/domains/process/) | [Process reference](/docs/reference/process/) |
| Network | TCP connections, listeners and network operations. | [Network](/docs/domains/network/) | [Network reference](/docs/reference/network/) |
| Concurrency | Bounded work admission, execution and coordination. | [Concurrency](/docs/domains/concurrency/) | [Concurrency reference](/docs/reference/concurrency/) |
| TLS | Authentication and encryption over a Network connection. | [TLS](/docs/domains/tls/) | [TLS reference](/docs/reference/tls/) |
| HTTP | HTTP/1.1 messages and exchanges over Network. | [HTTP](/docs/domains/http/) | [HTTP reference](/docs/reference/http/) |

The guides explain how to design with each capability. The API pages give declarations, ownership, failure behavior and related interfaces. [Platform support](/docs/platforms/) distinguishes availability and qualification by host and target.

## Dependencies and composition

The Vix 3.0.2 SDK declares these direct library relationships. Public link requirements propagate to consumers; private backend dependencies are acquired only when their component is selected.

| Component | Direct Vix dependencies | Other dependencies and selection |
| --- | --- | --- |
| Files | Standard | Native filesystem provider. |
| Process | Standard, Files | Native process provider. |
| Network | Standard | Native network provider; platform libraries where required. |
| Concurrency | Standard | Native threading facilities where required. |
| TLS | Network, Standard | Separate SDK component with an OpenSSL backend. |
| HTTP | Network, Standard | Separate SDK component; plain HTTP does not require TLS or OpenSSL. |
| HTTPS integration | HTTP, TLS | Separate composition; it also receives their transitive dependencies. |

These are library dependencies, not a required application stack. Process depends on Files, but Files does not depend on Process. HTTP can be selected without TLS; HTTPS requires both. TLS and HTTP components are separately selected and have their own [availability and qualification](/docs/platforms/). The SDK also carries private integration code, which is not an additional public API.

In a native [project manifest](/docs/toolchain/manifests/vix-toml/#field-targets-sdk), list only the SDK components a target uses. An executable can put `Files` in `targets.sdk.private`; a reusable library exposes it through `targets.sdk.public` only when consumers need Files in its public interface. The [build system guide](/docs/toolchain/build-system/) explains target usage requirements and the [SDK distribution guide](/docs/toolchain/distributions/) explains component availability. CMake compatibility follows its own component names and does not change the native manifest model.
