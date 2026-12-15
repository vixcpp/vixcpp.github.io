# Getting started with an HTTP exchange

This project runs one program in two roles. The receiver listens on an operating-system-assigned loopback port and writes that port to a `ready` file. The sender reads the port, sends one `GET /sample` request and receives an owned `Response`. HTTP operates over plain TCP here; use the separate [HTTPS composition](/docs/domains/http/https-and-security/) when confidentiality and server authentication are required. The `Host` field in this example is HTTP metadata, not a TLS identity check.

```text
http-peer/
├── .gitignore
├── vix.toml
└── src/
    └── main.cpp
```

**.gitignore**

```text
.vix/
ready
```

**vix.toml**

```toml
format = 1

[project]
name = "http-peer"

[[targets]]
name = "http-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["HTTP"]
```

The target selects the installed native `HTTP` SDK component; it links Network and Standard through the component dependency graph. No CMake file or OpenSSL configuration is needed for plain HTTP.

**src/main.cpp**

```cpp
#include <cstddef>
#include <fstream>
#include <optional>
#include <string>
#include <thread>
#include <vix/Args.hpp>
#include <vix/Deadline.hpp>
#include <vix/Duration.hpp>
#include <vix/Print.hpp>
#include <vix/http/Http.hpp>
#include <vix/network/Provider.hpp>

int main(int argc, char** argv)
{
    using namespace vix::network;
    using namespace vix::http;

    auto arguments = vix::args(argc, argv);
    if (arguments.size() != 1 ||
        (arguments[0] != "receiver" && arguments[0] != "sender" && arguments[0] != "invalid"))
    {
        return 1;
    }
    const bool receiver = arguments[0] == "receiver";
    auto address = Address::parse("127.0.0.1");
    if (!address)
    {
        return 2;
    }
    unsigned port = 0;
    if (arguments[0] == "sender")
    {
        std::ifstream ready("ready");
        if (!(ready >> port) || port == 0 || port > 65535)
        {
            return 3;
        }
    }
    auto endpoint = Endpoint::create(address.take(), port);
    if (!endpoint)
    {
        return 3;
    }
    auto created = Provider::create();
    if (!created)
    {
        return 4;
    }
    auto provider = created.take();
    std::optional<TcpListener> listener;
    if (receiver)
    {
        auto opened = provider.listen(endpoint.value());
        if (!opened)
        {
            return 5;
        }
        listener.emplace(opened.take());
        auto local = listener->local_endpoint();
        if (!local)
        {
            return 6;
        }
        std::ofstream ready("ready");
        ready << local.value().port() << '\n';
        ready.close();
    }
    const auto retire = [&](int status)
    {
        if (listener && !listener->close())
        {
            return 14;
        }
        auto limit = vix::Deadline::after(vix::Duration::milliseconds(5000));
        while (!limit.reached())
        {
            auto stopped = provider.shutdown();
            if (stopped)
            {
                return status;
            }
            if (stopped.error().identity() != provider_in_use)
            {
                return 14;
            }
            std::this_thread::yield();
        }
        return 14;
    };
    if (arguments[0] == "invalid")
    {
        Request request;
        auto prepared = exchange(provider, endpoint.value(), request);
        if (prepared || prepared.error().identity() != invalid_message)
        {
            return retire(15);
        }
        if (!vix::print("invalid request: missing Host"))
        {
            return retire(16);
        }
        return retire(0);
    }
    if (receiver)
    {
        auto prepared = accept(provider, *listener);
        if (!prepared)
        {
            return retire(7);
        }
        auto accepted = run(provider, prepared.take());
        if (!accepted || accepted.value().status() != vix::CompletionStatus::Success)
        {
            return retire(8);
        }
        auto session = accepted.take().take();
        auto reading = session.receive_request();
        if (!reading)
        {
            session.close();
            return retire(9);
        }
        auto received = run(provider, reading.take());
        if (!received || received.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(10);
        }
        auto request = received.take().take();
        if (!vix::print("receiver target:", request.target))
        {
            session.close();
            return retire(11);
        }
        Response response;
        response.body = {std::byte{'O'}, std::byte{'K'}};
        auto writing = session.send_response(response);
        if (!writing)
        {
            session.close();
            return retire(12);
        }
        auto sent = run(provider, writing.take());
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(13);
        }
        session.close();
        return retire(0);
    }
    Request request;
    request.target = "/sample";
    request.headers.push_back({"Host", "peer.example"});
    auto prepared = exchange(provider, endpoint.value(), request);
    if (!prepared)
    {
        return retire(7);
    }
    auto observed = run(provider, prepared.take());
    if (!observed || observed.value().status() != vix::CompletionStatus::Success)
    {
        return retire(8);
    }
    auto response = observed.take().take();
    std::string body;
    for (std::byte byte : response.body)
    {
        body.push_back(static_cast<char>(std::to_integer<unsigned char>(byte)));
    }
    if (!vix::print("sender status:", response.status_code, "body:", body))
    {
        return retire(9);
    }
    return retire(0);
}
```

Build once. Start the receiver in one terminal. When `ready` appears, start the sender in another terminal from the same project directory. Both tested processes exited zero on Linux x86-64. The program closes its one-shot server session, listener and provider after the exchange. The receiver and sender print only after observing successful operation completions.

```console
$ vix build --quiet
```

Receiver terminal:

```console
$ vix run http-peer --quiet --diagnostics=off -- receiver
receiver target: /sample
```

Sender terminal:

```console
$ vix run http-peer --quiet --diagnostics=off -- sender
sender status: 200 body: OK
```

The example can also verify preparation failure without opening a connection. With no HTTP/1.1 `Host` field, `exchange()` returns a failed `Result` carrying [`invalid_message`](/docs/reference/http/errors/invalid_message/). The program checks that identity before reporting the condition:

```console
$ vix run http-peer --quiet --diagnostics=off -- invalid
invalid request: missing Host
```

A separate local interoperability check used `curl --http1.1` against the receiver and obtained `OK`; another used the Vix sender against a small independent HTTP/1.1 socket peer. These checks cover the shown fixed-length exchange, not every HTTP implementation. Remove the generated `ready` file after use. The port and relative scheduling of the two processes may vary; the protocol message and printed values are fixed for this example.

## Source code

- [Public HTTP declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp) — message values and exchange/session operations.
- [HTTP API implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp) — validation, snapshots and one-shot progression.
- [HTTP/1 parser](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp) — syntax and framing.

## Related documentation

- [HTTP overview](/docs/domains/http/)
- [Messages and headers](/docs/domains/http/messages-and-headers/)
- [Sessions and execution](/docs/domains/http/sessions-and-execution/)
- [HTTP API reference](/docs/reference/http/)
- [Network Domain](/docs/domains/network/)

## Specifications and external references

- [HTTP Semantics, RFC 9110](https://www.rfc-editor.org/info/rfc9110/) — request and response semantics.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/) — wire messages and framing.
