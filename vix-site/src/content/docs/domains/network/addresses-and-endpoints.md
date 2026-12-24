## Addresses and endpoints {#addresses-and-endpoints}

An IP address names a network-layer location; an endpoint combines that address with a TCP port. Neither value opens a socket or establishes reachability. [`Address::parse()`](/docs/reference/network/types/address/#parse) accepts numeric IPv4 and IPv6 text. It rejects hostnames: there is no public DNS lookup or name-resolution operation in this Domain. IPv6 may include a decimal numeric scope such as `fe80::1%2`; interface names are not resolved. `Address::display()` may normalize the textual spelling and appends a nonzero numeric scope. Equality compares family, address bytes and scope, not original text.

[`Endpoint::create()`](/docs/reference/network/types/endpoint/#create) accepts ports from 0 through 65535. Port zero is useful for a local listener, which asks the OS to assign an available port; `listener.local_endpoint()` retrieves the result. An outgoing `connect()` to port zero fails with [`invalid_port`](/docs/reference/network/errors/invalid_port/). A wildcard local address selects an interface set for binding, whereas a loopback address limits the example to local communication. A bound wildcard address does not identify a single remote-reachable interface.

The following standalone program checks successful numeric parsing and two invalid values. Save it as `main.cpp`. It prints the stored endpoint port zero before any listener is created.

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
$ vix main.cpp
127.0.0.1 0 true true
```

`invalid_address` and `invalid_port` are runtime [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) values. The two `true` values verify their identities without matching platform-specific message text. Address construction allocated no native socket. A successful parse cannot establish route availability or peer identity.

The transcript shows program stdout. On an uncached run, the Toolchain may also print compilation progress to stderr.

### Choose an address deliberately {#addresses-and-endpoints--choose-an-address-deliberately}

| Purpose | IPv4 | IPv6 | Effect |
| --- | --- | --- | --- |
| Local-only communication | `127.0.0.1` | `::1` | Binds or targets the host's loopback interface. |
| Listen on eligible interfaces | `0.0.0.0` | `::` | May expose the listener beyond the local host. |

A wildcard address is appropriate for binding, not an ordinary remote service destination. The operating system and its configuration determine whether IPv6 is enabled and whether a wildcard listener also handles IPv4. Do not infer dual-stack reachability from an [`Address`](/docs/reference/network/types/address/) value alone.

[`Address::parse()`](/docs/reference/network/types/address/#parse) accepts numeric text only. An IPv6 zone suffix must be a decimal numeric scope ID; interface names are not resolved. `display()` can normalize spelling and is not required to reproduce the input. Equality compares stored family, address bytes and scope ID. An [`Endpoint`](/docs/reference/network/types/endpoint/) owns its address and a 16-bit port. Its `address()` accessor returns a reference tied to the endpoint's lifetime. Port zero is a valid constructed value for a listener request, but a remote [`connect()`](/docs/reference/network/types/provider/#connect) requires a nonzero destination port.
