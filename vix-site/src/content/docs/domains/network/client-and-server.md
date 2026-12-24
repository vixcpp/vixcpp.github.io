## Client and server project {#client-and-server}

The [first Network program](/docs/domains/network/#getting-started) uses one process. This project has two independent executables. The server listens on IPv4 loopback and asks the operating system for a free port. The client receives that actual port as an argument. Both programs use a four-byte application record and keep reading until all four bytes arrive, so neither relies on a single TCP receive preserving a message boundary.

### Create the native project {#client-and-server--create-the-native-project}

Create this directory structure. The [`vix.toml`](/docs/toolchain/manifests/vix-toml/) manifest declares two executable targets. Each target selects the Network SDK component privately; the component brings its public Standard dependency. Save the files exactly as shown.

```text
network-pair/
├── vix.toml
└── src/
    ├── server.cpp
    └── client.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "network-pair"

[[targets]]
name = "server"
kind = "executable"
sources = ["src/server.cpp"]

[targets.sdk]
private = ["Network"]

[[targets]]
name = "client"
kind = "executable"
sources = ["src/client.cpp"]

[targets.sdk]
private = ["Network"]
```

**src/server.cpp**

```cpp
#include <array>
#include <cstddef>
#include <cstdio>
#include <cstdint>
#include <span>
#include <string>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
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
    auto endpoint = Endpoint::create(address.take(), 0);
    if (!endpoint)
    {
        return 2;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 3;
    }
    auto provider = created.take();
    auto listening = provider.listen(endpoint.value());
    if (!listening)
    {
        return 4;
    }
    auto listener = listening.take();
    auto bound = listener.local_endpoint();
    if (!bound)
    {
        return 5;
    }
    if (!vix::print("Listening on port:", bound.value().port()) || std::fflush(stdout) != 0)
    {
        return 6;
    }
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::seconds(30));
    auto accepted = run(provider, listener.accept(options));
    if (!accepted || accepted.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    auto connection = accepted.take().take();
    std::array<std::byte, 4> bytes{};
    std::size_t filled = 0;
    while (filled < bytes.size())
    {
        auto received = run(provider, connection.receive(std::span<std::byte>(bytes).subspan(filled), options));
        if (!received || received.value().status() != vix::CompletionStatus::Success)
        {
            return 8;
        }
        std::size_t count = received.value().value();
        if (count == 0)
        {
            return 9;
        }
        filled += count;
    }
    std::string message(reinterpret_cast<const char*>(bytes.data()), bytes.size());
    if (!vix::print("Server received:", message))
    {
        return 10;
    }
    const std::string reply = "pong";
    auto sent = run(provider, connection.send(std::as_bytes(std::span(reply.data(), reply.size())), options));
    if (!sent || sent.value().status() != vix::CompletionStatus::Success)
    {
        return 11;
    }
    auto a = connection.close();
    auto b = listener.close();
    auto c = provider.shutdown();
    return a && b && c ? 0 : 12;
}
```

**src/client.cpp**

```cpp
#include <array>
#include <charconv>
#include <cstddef>
#include <cstdint>
#include <span>
#include <string>
#include <string_view>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/network/Provider.hpp>

int main(int argc, char **argv)
{
    using namespace vix::network;
    const auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1)
    {
        vix::print("Usage: client PORT");
        return 1;
    }
    const std::string_view port_text = arguments[0];
    std::uint32_t port = 0;
    auto parsed = std::from_chars(port_text.data(), port_text.data() + port_text.size(), port);
    if (parsed.ec != std::errc{} || parsed.ptr != port_text.data() + port_text.size() || port == 0)
    {
        vix::print("Invalid port");
        return 2;
    }
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 3;
    }
    auto endpoint = Endpoint::create(address.take(), port);
    if (!endpoint)
    {
        return 4;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 5;
    }
    auto provider = created.take();
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::seconds(30));
    auto connected = run(provider, provider.connect(endpoint.value(), options));
    if (!connected || connected.value().status() != vix::CompletionStatus::Success)
    {
        return 6;
    }
    auto connection = connected.take().take();
    const std::string request = "ping";
    auto sent = run(provider, connection.send(std::as_bytes(std::span(request.data(), request.size())), options));
    if (!sent || sent.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    std::array<std::byte, 4> bytes{};
    std::size_t filled = 0;
    while (filled < bytes.size())
    {
        auto received = run(provider, connection.receive(std::span<std::byte>(bytes).subspan(filled), options));
        if (!received || received.value().status() != vix::CompletionStatus::Success)
        {
            return 8;
        }
        std::size_t count = received.value().value();
        if (count == 0)
        {
            return 9;
        }
        filled += count;
    }
    std::string reply(reinterpret_cast<const char*>(bytes.data()), bytes.size());
    if (!vix::print("Client received:", reply))
    {
        return 10;
    }
    auto a = connection.close();
    auto b = provider.shutdown();
    return a && b ? 0 : 11;
}
```


### Build and run {#client-and-server--build-and-run}

From the project root, run [`vix build`](/docs/toolchain/commands/build/) to build both targets. Then start the server with [`vix run server`](/docs/toolchain/commands/run/) in one terminal. Read the port after `Listening on port:` and, while the server is waiting, run [`vix run client -- PORT`](/docs/toolchain/commands/run/#program-arguments) in a second terminal, replacing `PORT` with the number printed by your server. The first terminal finishes after the client exchanges data.

These are the observed Linux x86-64 Vix 3.0.2 sessions. The compiler timings and assigned port change between runs. The server's final line appeared after the client connected; each program exited with status zero.

```console
$ vix run server
Compiling server...
Compiling server 4.43s
Linking server 0.16s
Listening on port: 38819
Server received: ping
```

```console
$ vix run client -- 38819
Compiling client...
Compiling client 4.34s
Linking client 0.16s
Client received: pong
```


### What the exchange establishes {#client-and-server--what-the-exchange-establishes}

The server creates a [`TcpListener`](/docs/reference/network/types/tcplistener/) before the client connects. [`local_endpoint()`](/docs/reference/network/types/tcplistener/#local-endpoint) reveals the chosen port. Both sides call [`run()`](/docs/reference/network/functions/run/) to consume Network operations and check both its outer [`Result`](/docs/reference/standard/types/result/) and the terminal [`Completion`](/docs/reference/standard/types/completion/). A single absolute [`Deadline`](/docs/reference/standard/types/deadline/) is shared across each program's connect or accept, receive and send steps. The loop advances by the returned byte count; zero before four bytes means a truncated record. A successful send confirms local acceptance of its four bytes, not remote application processing. Each close is invoked separately before provider shutdown.

This example uses fixed-width `ping` and `pong` only to make the framing rule visible. A real protocol must define invalid input, multiple messages, authentication where needed, size limits and recovery after partial sends. See [streams and framing](/docs/domains/network/#streams-and-framing), [operation outcomes](/docs/domains/network/#operation-outcomes) and [security](/docs/domains/network/#security).
