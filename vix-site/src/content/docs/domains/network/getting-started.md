# Getting started

This single native program creates a listener on the IPv4 loopback address, asks the operating system for a free port, connects to that port, and accepts the connection. Both endpoints remain in one process for a deterministic local example. The same API can communicate with a separate executable that speaks the expected byte protocol.

```text
network-loopback/
├── vix.toml
└── src/
    └── main.cpp
```

**vix.toml**

```toml
format = 1

[project]
name = "network-loopback"

[[targets]]
name = "network-loopback"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["Network"]
```

**src/main.cpp**

```cpp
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
    std::array<std::byte, 32> buffer{};
    auto receiving = run(provider, receiver.receive(buffer));
    if (!receiving || receiving.value().status() != vix::CompletionStatus::Success)
    {
        return 9;
    }
    auto count = receiving.value().value();
    std::string received(reinterpret_cast<const char*>(buffer.data()), count);
    if (!sender.shutdown_write())
    {
        return 10;
    }
    auto final_read = run(provider, receiver.receive(buffer));
    if (!final_read || final_read.value().status() != vix::CompletionStatus::Success)
    {
        return 11;
    }
    bool eof = final_read.value().value() == 0;
    if (!sender.close() || !receiver.close() || !listener.close() || !provider.shutdown())
    {
        return 12;
    }
    return vix::print(received, eof) ? 0 : 13;
}
```

```console
$ vix build --quiet
$ vix run network-loopback --quiet --diagnostics=off
sample true
```

The manifest links the `Network` SDK component; no TLS, HTTP, CMake or Ninja declaration is needed for an ordinary native project. `Address::parse()` and `Endpoint::create()` perform no network I/O. `listen()` binds synchronously; `local_endpoint()` returns the actual selected port. `connect()` and `accept()` start only when their operations are consumed by `run()`. The outer `Result` checks runner admission; the inner `Completion` checks the network operation.

The sender supplies six bytes. The successful `send()` reports that all six were accepted locally. The receiver uses the actual returned byte count to construct its text. After `shutdown_write()`, the next nonempty receive observes zero bytes and prints `true` for EOF. This local result does not prove that every network read returns a complete application message. Both connections and the listener are explicitly closed before provider shutdown. The port number is intentionally not printed because the operating system chooses it.

The tested commands exited zero on Linux x86-64. `vix::print()` output is the only program output in the transcript; `--quiet` suppresses normal build and run progress.

## Source code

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
