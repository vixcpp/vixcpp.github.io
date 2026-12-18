# Documentation coverage inventory

The API reference is organized by public identity, with [Domain guides](/docs/domains/) for the behavior behind those identities. The maintained inventory also tracks public headers, Toolchain commands, manifest formats, and Toolchain diagnostic codes. A route in that inventory establishes where documentation belongs; it does not prove that every claim on the destination page has been technically reviewed.

## Baselines

The Toolchain command, format and diagnostic inventory was prepared from Vix 3.0.0 source revision [`53e3ca9`](https://github.com/vixcpp/vix/tree/53e3ca96b8f89355fa272e1c937568025de93f05) and CLI revision [`076a8be`](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440). Standard, Process, Network, Concurrency, TLS and HTTP reference declarations remain linked to their separately audited [`1f9d541`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6) snapshot. The inventoried public header bytes for those groups were also compared with the published Vix 3.0.2 source and were unchanged. Files references instead use the [Vix 3.0.1 source](/docs/reference/files/) directly. Implementation behavior can change while a public header remains identical; consult the affected version histories. Local examples reporting `vix 3.0.0-dev.127227c` remain evidence for that development build, not Vix 3.0.1 runtime qualification.

## Public header groups

| Group | Headers in the inventory | Reference |
| --- | ---: | --- |
| Standard | 15 | [Standard API](/docs/reference/standard/) |
| Files | 7 | [Files API](/docs/reference/files/) |
| Concurrency | 2 | [Concurrency API](/docs/reference/concurrency/) |
| Process | 10 | [Process API](/docs/reference/process/) |
| Network | 7 | [Network API](/docs/reference/network/) |
| TLS | 3 | [TLS API](/docs/reference/tls/) |
| HTTP | 2 | [HTTP API](/docs/reference/http/) |

The counts include convenience headers where present. Each Domain reference has an identity inventory and individual entries. Publication checks cover routes, search, and the sitemap; source-level contract review remains an editorial and engineering task for each release.

## Toolchain and configuration

The inventory tracks 14 [public commands](/docs/toolchain/commands/), six [manifest formats](/docs/toolchain/manifests/), and 38 [Toolchain diagnostic identities](/docs/diagnostics/). Command guides explain arguments and options. Manifest pages explain recognized fields and their validation. Diagnostic pages distinguish a Toolchain code from the underlying compiler, operating system, or library error.

Automated checks compare the inventory with published routes and page content. Optional source and released CLI checks require the matching checkout or executable. These checks catch missing entries and some drift; they do not prove the accuracy of every behavioral contract, example, or platform claim.

## Source code

- [Vix 3.0.0 source revision: released inventory baseline](https://github.com/vixcpp/vix/tree/53e3ca96b8f89355fa272e1c937568025de93f05)
- [Vix CLI revision: command and diagnostic baseline](https://github.com/vixcpp/cli/tree/076a8be52e91219d7ed5425770acf73f28750440)
- [Earlier audited public-header snapshot for Standard and five Domains](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6)
- [Vix 3.0.1 public-header comparison source](https://github.com/vixcpp/vix/tree/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c)

## Related documentation

- [API reference](/docs/reference/)
- [Toolchain commands](/docs/toolchain/commands/)
- [Toolchain manifests](/docs/toolchain/manifests/)
- [Diagnostics](/docs/diagnostics/)
