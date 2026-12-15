# Network — TCP communication with explicit progress

A network socket is not a message channel with a predictable sequence of complete packets appearing at the application boundary. TCP transports an ordered **byte stream**: the native socket may perform partial writes internally, reads may receive fewer bytes than requested, and application messages can span several reads or share the same read buffer. Connections can fail before establishment, after some bytes have been transferred or while a cancellation request races with normal completion. The Vix Network Domain provides explicit addresses, endpoints, TCP listeners, connections and operations whose results follow the Standard's completion model, without pretending to supply HTTP, TLS or WebSocket protocols as part of the currently stable API.

## Provider ownership and operation progress

`Provider` is the entry point for network execution. `Provider::create()` constructs a provider with a background progress mechanism on supported native platforms, while `Provider::create_cooperative()` constructs one whose work advances when the owning thread explicitly calls `poll()`. A cooperative provider is thread-affine, and recursive polling is disallowed: callers must not move its resources across arbitrary threads and expect identical behavior. This is a Domain-specific progress resource, not a global Vix runtime that every C++ application must start. Both modes use the public network operations, but the scheduling and host facilities responsible for progress differ.

The synchronous bridge `run(provider, operation)` starts one operation and waits for its terminal `Completion<T>` where the provider supports that mode. The outer return type is `Result<Completion<T>>`, and these layers have different meanings: a failed outer `Result` indicates that the runner itself could not admit or observe the operation, while the inner `Completion` describes success, failure or cancellation of the network action. Avoid throwing away that distinction in helper functions. A coroutine may also `co_await` an `Operation<T>` where the surrounding application has an appropriate coroutine integration; this does not make every provider a universal coroutine scheduler.

## Addresses and endpoints

`Address::parse(string_view)` accepts a textual IP address and returns `Result<Address>`, with `family()`, `scope_id()` and `display()` available for inspection. `Endpoint::create(Address, uint32_t port)` associates an address with a checked port and returns a result rather than silently truncating an invalid integer. These types keep the network destination structured instead of treating arbitrary strings as socket endpoints. An endpoint containing `127.0.0.1` refers to IPv4 loopback, so it is suitable for local tests without exposing the service on external interfaces; an IPv6 endpoint uses the corresponding address family and may require scope information for certain addresses.

The stable Network API uses IP addresses and TCP connections; it is not a general DNS resolver or service-discovery library simply because an application can later integrate those facilities through other dependencies. Likewise an address is not permission to use it. Firewalls, interface configuration, port occupation and host-level capabilities can prevent binding or connecting even when endpoint construction succeeded. Always handle the real operation outcome separately from address parsing.

## TCP listeners and connections

`provider.listen(endpoint, ListenOptions)` returns `Result<TcpListener>` and requests that the provider establish a listening socket. A listener offers `accept(OperationOptions)`, returning `Operation<TcpConnection>` that eventually produces a terminal completion, and `close()` for explicit release. A successful acceptance yields a `TcpConnection`, whose `receive(span<byte>, options)` and `send(span<const byte>, options)` perform byte-stream I/O. The connection also offers `shutdown_write()` to signal that the local side will not send more bytes and `close()` to release the socket resource. The combination of half-close and EOF makes many simple request/response protocols easier to reason about than assuming the peer knows when one application-level message ends.

A listener does not own a universal “server forever” loop. The program decides whether to accept one connection or many, where to store connection handles, how to bound concurrent activity and when to close outstanding resources. The example server below accepts a single connection to make those transitions observable, while a production server needs connection admission policy and resource limits. The Concurrency Domain may help schedule CPU-bound work, but it is not automatically responsible for driving Network's reactor.

## Partial transfers and framing

`receive` takes a mutable byte span and reports how many bytes were transferred. A successful operation returning zero bytes is meaningful and can indicate EOF according to the operation contract; callers must not treat it as a full application message. `send` takes a const byte span and returns `Operation<void>`: a successful completion means the complete span was accepted by the socket, while a failed or cancelled send may already have transmitted a prefix. Do not assume a successful send is an application-level message boundary, and do not blindly retry a failed send without accounting for a possibly transmitted prefix. If an application needs to exchange records, define framing explicitly using a length prefix, fixed-size header, delimiter protocol with escaping or a separately implemented higher-level format.

The buffer passed in a `std::span` is borrowed storage. The program must ensure the referenced allocation stays valid while the outstanding operation may use it; moving the surrounding vector or returning from a scope too early can create a dangling span. Connections and providers also have lifecycle obligations, especially during cancellation, shutdown or an outstanding accept. Safe code waits for the actual terminal completion rather than interpreting a request to cancel as proof that no more buffer accesses are possible. See [Resources and ownership](/docs/standard/resources-and-ownership).

## Operation options, deadlines and cancellation

An `OperationOptions` value can carry a deadline and cancellation token, connecting network operations to the Standard's `Deadline` and `CancellationToken` without changing the meaning of those types. A deadline is measured in monotonic time and defines a boundary for the operation, not a promise about the order in which the host will report socket readiness and expiration. Cancellation is a request that must race correctly with success, failure and socket closure, producing only one terminal `Completion`. Data already transmitted cannot generally be recalled, so an application must decide whether retrying a partially completed operation is safe for its own protocol.

Operation errors use identities from `vix/network/Errors.hpp` rather than text matching. A caller may encounter unavailable providers, invalid addresses or ports, bind failures, refused connections, peer disconnection, resource exhaustion or invalid operation state. Translate those outcomes into an application-specific policy at the correct layer; for example, a refused connection during a local test is not equivalent to failure of the compiler or to a cancelled user request. For a production protocol, include reconnect policy, connection lifetime tracking and bounded queues or backpressure, none of which can be inferred merely from the existence of `send()`.

## Cooperative networking and WASI Preview 2

The cooperative provider exists because some execution environments cannot or should not create background reactor threads. Its `poll()` method performs a nonblocking progress turn and reports observed progress; application code controls when those turns happen. Under WASI Preview 2, network access depends on the host's component model and capability policy; the target is `wasm32-wasip2`, not arbitrary browser WebAssembly with unpermissioned raw TCP sockets. A loopback example that works on Linux does not prove the same socket bind or connect permission exists in a sandboxed host. The [WebAssembly portability guide](/docs/portability/webassembly) documents the deployment boundary.

## Client/server practice

A client/server example is only complete when both sides agree about addressing, message framing and connection closure. The examples below keep their scope narrow by using one local listener, a simple byte exchange and explicit resource cleanup. The server requests port zero so the OS chooses an available ephemeral port, prints it, and asks the client to receive that port as a command-line argument. This avoids claiming a fixed port will be available on every developer machine. Because the examples live in separate processes, run the server first in one terminal and the client second in another.

### Worked example: `tcp_server.cpp`

Start this in a terminal before the client. Copy the ephemeral port printed on the first line into the client command. The code shown has been compiled and exercised against the uploaded Vix Network source on Linux.

```cpp title="examples/network/tcp_server.cpp"
/**
 * @file tcp_server.cpp
 * @brief Runs a single-client TCP echo server using Vix Network.
 *
 * Listens on an OS-assigned port. Pass the printed port to
 * examples/network/tcp_client.cpp from another terminal.
 * The server exits after serving one client.
 */

#include <vix/network/Provider.hpp>

#include <array>
#include <cstddef>
#include <iostream>
#include <span>

int main()
{
  using namespace vix::network;

  auto created = Provider::create();
  if (!created)
  {
    std::cerr << "Provider creation failed: " << created.error().message() << '\n';
    return 1;
  }
  auto provider = created.take();

  auto address = Address::parse("127.0.0.1");
  if (!address)
  {
    std::cerr << "Invalid address: " << address.error().message() << '\n';
    return 1;
  }
  auto endpoint = Endpoint::create(address.take(), 0);
  if (!endpoint)
  {
    std::cerr << "Invalid endpoint: " << endpoint.error().message() << '\n';
    return 1;
  }

  auto listening = provider.listen(endpoint.value());
  if (!listening)
  {
    std::cerr << "Listen failed: " << listening.error().message() << '\n';
    return 1;
  }
  auto listener = listening.take();
  auto actual_endpoint = listener.local_endpoint();
  if (!actual_endpoint)
  {
    std::cerr << "Cannot inspect listening endpoint.\n";
    return 1;
  }
  // This line also allows a test driver to discover the actual ephemeral port.
  std::cout << "Listening on 127.0.0.1:" << actual_endpoint.value().port()
            << " (one client)...\n" << std::flush;

  auto accepted = run(provider, listener.accept());
  if (!accepted)
  {
    std::cerr << "Accept runner failed: " << accepted.error().message() << '\n';
    return 1;
  }
  auto accepted_outcome = accepted.take();
  if (accepted_outcome.status() != vix::CompletionStatus::Success)
  {
    if (accepted_outcome.status() == vix::CompletionStatus::Failure)
      std::cerr << "Accept failed: " << accepted_outcome.error().message() << '\n';
    else
      std::cerr << "Accept was cancelled.\n";
    return 1;
  }
  auto client = accepted_outcome.take();
  std::cout << "Client connected. Echoing bytes...\n";

  std::array<std::byte, 4096> buffer{};
  while (true)
  {
    auto received = run(provider, client.receive(buffer));
    if (!received)
    {
      std::cerr << "Receive runner failed: " << received.error().message() << '\n';
      return 1;
    }
    auto receive_outcome = received.take();
    if (receive_outcome.status() != vix::CompletionStatus::Success)
    {
      std::cerr << "Receive did not complete successfully.\n";
      return 1;
    }
    const auto count = receive_outcome.take();
    if (count == 0)
      break; // Client half-closed its write direction.

    // Echo exactly the received chunk. TCP may split data across reads.
    auto sent = run(provider, client.send(
        std::span<const std::byte>{buffer.data(), count}));
    if (!sent)
    {
      std::cerr << "Send runner failed: " << sent.error().message() << '\n';
      return 1;
    }
    if (sent.value().status() != vix::CompletionStatus::Success)
    {
      std::cerr << "Send did not complete successfully.\n";
      return 1;
    }
  }

  // Tell the client no more echoed bytes are coming.
  if (!client.shutdown_write())
  {
    std::cerr << "Could not shut down client write direction.\n";
    return 1;
  }
  if (!client.close())
  {
    std::cerr << "Could not close TCP connection.\n";
    return 1;
  }
  if (!listener.close())
  {
    std::cerr << "Could not close TCP listener.\n";
    return 1;
  }
  if (!provider.shutdown())
  {
    std::cerr << "Could not shut down Network provider.\n";
    return 1;
  }

  std::cout << "Client served; server exiting.\n";
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_network_tcp_server -j2
./.vix-example-build/example_network_tcp_server
```

```text title="Observed stdout — Linux/GCC, source snapshot"
Listening on 127.0.0.1:45195 (one client)...
Client connected. Echoing bytes...
Client served; server exiting.
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The OS-assigned port in this captured output is illustrative and changes between runs. Start this server first, then pass its printed port to the client in another terminal.

### Worked example: `tcp_client.cpp`

Run this as `tcp_client <printed-port>` after the server starts. `send` completes only after accepting the entire span on success, while `receive` loops until EOF.

```cpp title="examples/network/tcp_client.cpp"
/**
 * @file tcp_client.cpp
 * @brief Connects to the Vix TCP echo server and exchanges a byte stream.
 *
 * Start tcp_server.cpp first and pass its printed port as argv[1].
 * Uses the synchronous run() bridge over asynchronous Network operations.
 */

#include <vix/network/Provider.hpp>

#include <array>
#include <charconv>
#include <string_view>
#include <cstddef>
#include <iostream>
#include <span>
#include <string>

int main(int argc, char **argv)
{
  using namespace vix::network;
  if (argc != 2)
  {
    std::cerr << "Usage: tcp_client <server-port>\n";
    return 2;
  }
  std::string_view port_arg{argv[1]};
  std::uint32_t port = 0;
  auto parsed = std::from_chars(port_arg.data(), port_arg.data() + port_arg.size(), port);
  if (parsed.ec != std::errc{} || parsed.ptr != port_arg.data() + port_arg.size() ||
      port == 0 || port > 65535)
  {
    std::cerr << "Invalid TCP port.\n";
    return 2;
  }

  auto created = Provider::create();
  if (!created)
  {
    std::cerr << "Provider creation failed: " << created.error().message() << '\n';
    return 1;
  }
  auto provider = created.take();

  auto address = Address::parse("127.0.0.1");
  if (!address)
  {
    std::cerr << "Invalid address: " << address.error().message() << '\n';
    return 1;
  }

  auto endpoint = Endpoint::create(address.take(), port);
  if (!endpoint)
  {
    std::cerr << "Invalid endpoint: " << endpoint.error().message() << '\n';
    return 1;
  }

  // run() starts one asynchronous operation and waits for its Completion.
  auto connected = run(provider, provider.connect(endpoint.value()));
  if (!connected)
  {
    std::cerr << "Runner failed: " << connected.error().message() << '\n';
    return 1;
  }
  auto connection_outcome = connected.take();
  if (connection_outcome.status() != vix::CompletionStatus::Success)
  {
    if (connection_outcome.status() == vix::CompletionStatus::Failure)
      std::cerr << "Connect failed: " << connection_outcome.error().message() << '\n';
    else
      std::cerr << "Connect was cancelled.\n";
    return 1;
  }
  auto connection = connection_outcome.take();

  const std::string message = "Hello from Vix Network!\n";
  const auto bytes = std::as_bytes(std::span{message.data(), message.size()});
  auto sent = run(provider, connection.send(bytes));
  if (!sent)
  {
    std::cerr << "Send runner failed: " << sent.error().message() << '\n';
    return 1;
  }
  if (sent.value().status() != vix::CompletionStatus::Success)
  {
    std::cerr << "Send did not complete successfully.\n";
    return 1;
  }

  // Signal end-of-request without closing the receive direction.
  auto half_closed = connection.shutdown_write();
  if (!half_closed)
  {
    std::cerr << "Write shutdown failed: " << half_closed.error().message() << '\n';
    return 1;
  }

  std::cout << "Echo from server: ";
  std::array<std::byte, 4096> buffer{};
  while (true)
  {
    auto received = run(provider, connection.receive(buffer));
    if (!received)
    {
      std::cerr << "Receive runner failed: " << received.error().message() << '\n';
      return 1;
    }
    auto outcome = received.take();
    if (outcome.status() != vix::CompletionStatus::Success)
    {
      if (outcome.status() == vix::CompletionStatus::Failure)
        std::cerr << "Receive failed: " << outcome.error().message() << '\n';
      else
        std::cerr << "Receive was cancelled.\n";
      return 1;
    }

    const auto count = outcome.take();
    if (count == 0)
      break; // EOF for a non-empty buffer.

    // TCP is a byte stream: a receive may contain only part of the echo.
    std::cout.write(reinterpret_cast<const char *>(buffer.data()),
                    static_cast<std::streamsize>(count));
  }

  if (!connection.close())
  {
    std::cerr << "Could not close TCP connection.\n";
    return 1;
  }
  if (!provider.shutdown())
  {
    std::cerr << "Could not shut down Network provider.\n";
    return 1;
  }
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_network_tcp_client -j2
./.vix-example-build/example_network_tcp_client <server-port>
```

```text title="Observed stdout — Linux/GCC, source snapshot"
Echo from server: Hello from Vix Network!
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The client was invoked with the ephemeral port announced by the simultaneously running server; replace `<server-port>` with that printed number.

### Worked example: `cooperative.cpp`

This program creates its own loopback listener and uses `Provider::create_cooperative()` to advance operations without a background reactor thread. The assigned port is deliberately nondeterministic.

```cpp title="examples/network/cooperative.cpp"
/**
 * @file cooperative.cpp
 * @brief Runs a TCP echo exchange with a thread-free Vix Network provider.
 *
 * This example is self-contained: both TCP endpoints run in one process.
 * run() advances the cooperative provider without a background reactor thread.
 */

#include <vix/network/Provider.hpp>

#include <array>
#include <cstddef>
#include <iostream>
#include <span>
#include <string>

int main()
{
  using namespace vix::network;

  auto created = Provider::create_cooperative();
  if (!created)
  {
    std::cerr << "Cannot create cooperative provider: " << created.error().message() << '\n';
    return 1;
  }
  auto provider = created.take();

  // Loopback + port 0 asks the OS to choose an available local port.
  auto address = Address::parse("127.0.0.1");
  if (!address)
    return 1;
  auto endpoint = Endpoint::create(address.take(), 0);
  if (!endpoint)
    return 1;

  auto listening = provider.listen(endpoint.value());
  if (!listening)
  {
    std::cerr << "Listen failed: " << listening.error().message() << '\n';
    return 1;
  }
  auto listener = listening.take();

  auto bound = listener.local_endpoint();
  if (!bound)
    return 1;
  std::cout << "Listening on port " << bound.value().port() << '\n';

  // run() drives the cooperative reactor until this connection completes.
  auto connected = run(provider, provider.connect(bound.value()));
  if (!connected)
  {
    std::cerr << "Runner failed: " << connected.error().message() << '\n';
    return 1;
  }
  auto connection_result = connected.take();
  if (connection_result.status() != vix::CompletionStatus::Success)
  {
    std::cerr << "Connect did not succeed.\n";
    return 1;
  }
  auto client = connection_result.take();

  auto accepted = run(provider, listener.accept());
  if (!accepted)
  {
    std::cerr << "Accept runner failed: " << accepted.error().message() << '\n';
    return 1;
  }
  auto accept_result = accepted.take();
  if (accept_result.status() != vix::CompletionStatus::Success)
  {
    std::cerr << "Accept did not succeed.\n";
    return 1;
  }
  auto server = accept_result.take();

  const std::string message = "Hello from cooperative Vix Network!\n";
  auto sent = run(provider, client.send(std::as_bytes(std::span{message.data(), message.size()})));
  if (!sent || sent.value().status() != vix::CompletionStatus::Success)
  {
    std::cerr << "Client send failed.\n";
    return 1;
  }

  // Tell the server no more input will arrive, while keeping the read side open.
  if (!client.shutdown_write())
    return 1;

  // Read until EOF, echoing each chunk. TCP does not preserve message boundaries.
  std::array<std::byte, 128> buffer{};
  while (true)
  {
    auto received = run(provider, server.receive(buffer));
    if (!received)
      return 1;
    auto outcome = received.take();
    if (outcome.status() != vix::CompletionStatus::Success)
      return 1;
    const auto count = outcome.take();
    if (count == 0)
      break;

    auto echoed = run(provider, server.send(std::span<const std::byte>{buffer.data(), count}));
    if (!echoed || echoed.value().status() != vix::CompletionStatus::Success)
      return 1;
  }
  if (!server.shutdown_write())
    return 1;

  std::cout << "Echo: ";
  while (true)
  {
    auto received = run(provider, client.receive(buffer));
    if (!received)
      return 1;
    auto outcome = received.take();
    if (outcome.status() != vix::CompletionStatus::Success)
      return 1;
    const auto count = outcome.take();
    if (count == 0)
      break;

    std::cout.write(reinterpret_cast<const char *>(buffer.data()),
                    static_cast<std::streamsize>(count));
  }

  if (!server.close() || !client.close() || !listener.close())
  {
    std::cerr << "Could not close all TCP resources.\n";
    return 1;
  }
  if (!provider.shutdown())
  {
    std::cerr << "Provider shutdown failed.\n";
    return 1;
  }
  return 0;
}
```

```bash title="Verified native CMake fixture — from the Vix source root"
cmake -S examples -B .vix-example-build -G Ninja
cmake --build .vix-example-build --target example_network_cooperative -j2
./.vix-example-build/example_network_cooperative
```

```text title="Observed stdout — Linux/GCC, source snapshot"
Listening on port 44343
Echo: Hello from cooperative Vix Network!
```

The executable exited with status `0` and no stderr in the Linux/GCC example-validation run using the uploaded Vix source snapshot. This confirms the CMake-backed example, not the standalone `vix run` CLI mode. The printed port is OS-assigned and must not be treated as a stable expected number.

## A verified failure: invalid client port

The TCP client checks its command-line port before constructing a Vix endpoint. Port zero is valid when a server requests an OS-assigned listening port, but it is not an appropriate destination for this example's client invocation. Passing `0` produces a controlled input-validation failure: the program writes to stderr and returns an application status without attempting a connection. This is distinct from a refused connection, from `CompletionStatus::Cancelled` and from a runtime crash.

```bash title="Command — invalid client argument"
./.vix-example-build/example_network_tcp_client 0
```

```text title="Captured stderr — argument validation"
Invalid TCP port.
```

**Captured stdout:** empty. **Observed exit code:** `2`. This diagnostic comes from the example's own argument-validation branch, not from the Network provider or the compiler. To fix it, start `example_network_tcp_server`, read the port printed by the server and pass that nonzero port to the client. If connecting to that port still fails, handle the resulting network operation `Completion` separately from command-line validation.

## Designing a custom protocol

Design framing and limits before designing reconnect behavior. A length-prefixed message parser should reject lengths beyond an explicit cap before allocating its payload buffer; a delimiter protocol should define escaping and maximum line size; and any protocol should distinguish a clean peer half-close from a truncated frame. Use `Result` to represent immediate configuration failures and `Completion` to represent terminal network operation outcomes, so callers can distinguish local admission errors, remote failures and cancellation. When security or authentication is required, integrate an appropriate verified protocol or TLS implementation rather than inventing a claim that raw Vix TCP provides transport encryption. The [Network API reference](/docs/reference/network), [Time and deadlines](/docs/standard/time-and-deadlines) and [Execution](/docs/standard/execution) provide the related contracts.
