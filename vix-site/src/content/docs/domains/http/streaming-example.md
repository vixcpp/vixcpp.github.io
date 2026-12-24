## Streaming a response {#streaming-example}

A persistent server session can expose a request head before the body is buffered and can send a response in bounded chunks. This example handles one request, reads its empty body to completion, and sends `OK` with chunked HTTP/1.1 framing. The client uses the one-shot buffered `exchange()` API; the server's streaming choice is independent of how the client receives the complete response.

```text
http-stream/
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
name = "http-stream"

[[targets]]
name = "http-stream"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["HTTP"]
```

**src/main.cpp**

```cpp
#include <array>
#include <cstddef>
#include <fstream>
#include <optional>
#include <span>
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
        (arguments[0] != "receiver" && arguments[0] != "sender"))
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
    if (!receiver)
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
    auto retire = [&](int status)
    {
        if (listener && !listener->close())
        {
            return 15;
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
                return 15;
            }
            std::this_thread::yield();
        }
        return 15;
    };
    if (receiver)
    {
        auto prepared = accept_persistent(provider, *listener);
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
        auto head_operation = session.receive_request_head();
        if (!head_operation)
        {
            session.close();
            return retire(9);
        }
        auto head_result = run(provider, head_operation.take());
        if (!head_result || head_result.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(10);
        }
        auto head = head_result.take().take();
        std::array<std::byte, 16> input{};
        auto body_operation = session.read_request_body(input);
        if (!body_operation)
        {
            session.close();
            return retire(11);
        }
        auto body_result = run(provider, body_operation.take());
        if (!body_result || body_result.value().status() != vix::CompletionStatus::Success ||
            !body_result.value().value().end)
        {
            session.close();
            return retire(12);
        }
        Response response;
        response.headers.push_back({"Content-Type", "text/plain"});
        auto beginning = session.begin_response(response, std::nullopt, {}, true);
        if (!beginning)
        {
            session.close();
            return retire(13);
        }
        auto begun = run(provider, beginning.take());
        if (!begun || begun.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(13);
        }
        const std::string message = "OK";
        auto bytes = std::as_bytes(std::span(message.data(), message.size()));
        auto writing = session.write_response_body(bytes);
        if (!writing)
        {
            session.close();
            return retire(14);
        }
        auto written = run(provider, writing.take());
        if (!written || written.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(14);
        }
        auto finishing = session.finish_response();
        if (!finishing)
        {
            session.close();
            return retire(14);
        }
        auto finished = run(provider, finishing.take());
        if (!finished || finished.value().status() != vix::CompletionStatus::Success)
        {
            session.close();
            return retire(14);
        }
        if (!vix::print("receiver target:", head.target, "body bytes:",
                        body_result.value().value().bytes))
        {
            session.close();
            return retire(14);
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
    if (!vix::print("sender body:", body))
    {
        return retire(9);
    }
    return retire(0);
}
```

Build once. Start the receiver, wait for the project-local `ready` file, and run the sender from the same directory. These are the observed Linux x86-64 outputs; both programs exited zero.

```console
$ vix build --quiet
```

Receiver terminal:

```console
$ vix run http-stream --quiet --diagnostics=off -- receiver
receiver target: /sample body bytes: 0
```

Sender terminal:

```console
$ vix run http-stream --quiet --diagnostics=off -- sender
sender body: OK
```

`receive_request_head()` returns before body completion. The subsequent `read_request_body()` reports `end = true` and zero bytes for this empty request. The response head chooses chunked framing because `begin_response()` receives no known body length. `write_response_body()` snapshots the two supplied bytes, and `finish_response()` emits terminal framing. The server requests connection closure after this response, so it does not enter another request cycle. The session handles one operation at a time; streaming does not make the body unbounded or make concurrent exchanges valid. Remove `ready` when finished.

### Source code {#streaming-example--source-code}

- [Persistent session declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): streaming operations and result values.
- [Persistent session implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): state and chunk progression.
- [HTTP/1 parser and serializer](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): body and chunk framing.

### Related documentation {#streaming-example--related-documentation}

- [Persistence and streaming](/docs/domains/http/#persistence-and-streaming)
- [Framing and limits](/docs/domains/http/#framing-and-limits)
- [PersistentServerSession API](/docs/reference/http/types/persistentserversession/)
- [Network Domain](/docs/domains/network/)

### Specifications and external references {#streaming-example--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): chunked transfer coding and persistence.
