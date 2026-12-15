# Addresses and endpoints

An IP address names a network-layer location; an endpoint combines that address with a TCP port. Neither value opens a socket or establishes reachability. [`Address::parse()`](/docs/reference/network/types/address/#parse) accepts numeric IPv4 and IPv6 text. It rejects hostnames: there is no public DNS lookup or name-resolution operation in this Domain. IPv6 may include a decimal numeric scope such as `fe80::1%2`; interface names are not resolved. `Address::display()` may normalize the textual spelling and appends a nonzero numeric scope. Equality compares family, address bytes and scope, not original text.

[`Endpoint::create()`](/docs/reference/network/types/endpoint/#create) accepts ports from 0 through 65535. Port zero is useful for a local listener, which asks the OS to assign an available port; `listener.local_endpoint()` retrieves the result. An outgoing `connect()` to port zero fails with [`invalid_port`](/docs/reference/network/errors/invalid_port/). A wildcard local address selects an interface set for binding, whereas a loopback address limits the example to local communication. A bound wildcard address does not identify a single remote-reachable interface.

The following complete program checks successful numeric parsing and two invalid values. It prints the stored endpoint port zero before any listener is created.

```text
network-address/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "network-address"

[[targets]]
name = "network-address"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Network"]
```

**src/main.cpp**

```cpp
#include <vix/Print.hpp>
#include <vix/network/Address.hpp>

int main()
{
    auto address = vix::network::Address::parse("127.0.0.1");
    if (!address)
    {
        return 1;
    }
    auto endpoint = vix::network::Endpoint::create(address.take(), 0);
    if (!endpoint)
    {
        return 2;
    }
    auto bad_address = vix::network::Address::parse("not-an-address");
    auto bad_port = vix::network::Endpoint::create(endpoint.value().address(), 65536);
    if (bad_address || bad_port)
    {
        return 3;
    }
    return vix::print(endpoint.value().address().display(), endpoint.value().port(),
        bad_address.error().identity() == vix::network::invalid_address,
        bad_port.error().identity() == vix::network::invalid_port) ? 0 : 4;
}
```

```console
$ vix build --quiet
$ vix run network-address --quiet --diagnostics=off
127.0.0.1 0 true true
```

`invalid_address` and `invalid_port` are runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values. The two `true` values verify their identities without matching platform-specific message text. Address construction allocated no native socket. A successful parse cannot establish route availability or peer identity.

## Source code

- [Address and endpoint declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp) — numeric parsing, values, ports and error identities.
- [Address implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp) — parsing and formatting.
- [Public provider and operation declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp) — launch, progression and synchronous runner.
- [TCP connection declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp) — stream transfer and closure.
- [Network implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp) — connection, listener and operation behavior.
- [Engine implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp) — readiness, deadlines, continuations and shutdown.

## Related documentation

- [Network overview](/docs/domains/network/)
- [Network API reference](/docs/reference/network/)
- [Vix Standard](/docs/standard/)
- [Concurrency Domain](/docs/domains/concurrency/)
- [Platform support](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
