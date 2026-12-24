## Getting started {#getting-started}

A TCP connection carries bytes between two endpoints. This first program keeps both endpoints inside one process and binds the listener to IPv4 loopback, so it does not open a service on external interfaces. It asks the operating system for a free port instead of assuming one is available.

Before the code, keep these roles separate: an [`Address`](/docs/reference/network/types/address/) represents numeric IP text, an [`Endpoint`](/docs/reference/network/types/endpoint/) combines an address and port, a [`TcpListener`](/docs/reference/network/types/tcplistener/) accepts a connection, and each [`TcpConnection`](/docs/reference/network/types/tcpconnection/) transfers bytes in one or both directions. The [`Provider`](/docs/reference/network/types/provider/) progresses the operations. None of these types parses an application protocol for you.

### Exchange bytes on loopback {#getting-started--exchange-bytes-on-loopback}

Save the complete program as `main.cpp` and use [direct source execution](/docs/toolchain/commands/run/). The installed SDK supplies Network for this command.

**main.cpp**

```cpp
#include <algorithm>
#include <array>
#include <cstddef>
#include <span>
#include <string>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>

int main()
{
    using namespace vix::network;
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 1;
    }
    auto requested = Endpoint::create(address.take(), 0);
    if (!requested)
    {
        return 2;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 3;
    }
    auto provider = created.take();
    auto listening = provider.listen(requested.value());
    if (!listening)
    {
        return 4;
    }
    auto listener = listening.take();
    auto local = listener.local_endpoint();
    if (!local)
    {
        return 5;
    }
    auto connecting = run(provider, provider.connect(local.value()));
    if (!connecting || connecting.value().status() != vix::CompletionStatus::Success)
    {
        return 6;
    }
    auto sender = connecting.take().take();
    auto accepting = run(provider, listener.accept());
    if (!accepting || accepting.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    auto receiver = accepting.take().take();
    const std::string message = "sample";
    auto bytes = std::as_bytes(std::span(message.data(), message.size()));
    auto sending = run(provider, sender.send(bytes));
    if (!sending || sending.value().status() != vix::CompletionStatus::Success)
    {
        return 8;
    }
    std::array<std::byte, 2> buffer{};
    std::string received;
    while (received.size() < message.size())
    {
        auto space = std::span<std::byte>{buffer}.first(
            std::min(buffer.size(), message.size() - received.size()));
        auto receiving = run(provider, receiver.receive(space));
        if (!receiving)
        {
            return 9;
        }
        auto completion = receiving.take();
        if (completion.status() != vix::CompletionStatus::Success)
        {
            return 10;
        }
        const std::size_t count = completion.value();
        if (count == 0)
        {
            return 11;
        }
        received.append(reinterpret_cast<const char*>(buffer.data()), count);
    }
    auto sender_closed = sender.close();
    auto receiver_closed = receiver.close();
    auto listener_closed = listener.close();
    auto provider_closed = provider.shutdown();
    if (!sender_closed || !receiver_closed || !listener_closed || !provider_closed)
    {
        return 12;
    }
    return vix::print(received) ? 0 : 13;
}
```

```console
$ vix main.cpp
sample
```


The listener receives port zero in [`Endpoint::create()`](/docs/reference/network/types/endpoint/#create); [`local_endpoint()`](/docs/reference/network/types/tcplistener/#local-endpoint) supplies the actual port after binding. [`connect()`](/docs/reference/network/types/provider/#connect) and [`accept()`](/docs/reference/network/types/tcplistener/#accept) construct lazy operations. [`run()`](/docs/reference/network/functions/run/) starts each operation and waits for its terminal [`Completion`](/docs/reference/standard/types/completion/). The outer [`Result`](/docs/reference/standard/types/result/) and inner completion are checked separately.

The sender supplies six bytes, while the receive buffer holds only two. The loop uses each returned byte count and stops only after six bytes have arrived; this verifies multiple reads in this example. TCP may split or combine sends differently in other runs. The successful [`send()`](/docs/reference/network/types/tcpconnection/#send) means the bytes were accepted by the local socket, not processed by a remote application.

The observed Linux x86-64 run with Vix 3.0.2 exited with code zero and printed `sample`. Compilation progress may appear separately on stderr. The port is intentionally absent from the transcript because the operating system selects it. Each connection and the listener is closed before the provider shuts down. Each cleanup call runs independently, so an earlier close failure cannot skip later cleanup.

### Continue {#getting-started--continue}

- [Addresses and endpoints](/docs/domains/network/#addresses-and-endpoints) explains IPv4, IPv6 and port selection.
- [Providers and progress](/docs/domains/network/#providers-and-progress) explains background and cooperative execution.
- [Streams and framing](/docs/domains/network/#streams-and-framing) explains how to define message boundaries above TCP.
- [Connections and listeners](/docs/domains/network/#connections-and-listeners) develops the listener and connection lifecycle.
- [Client and server](/docs/domains/network/#client-and-server) moves the exchange into two native executable targets.
