## Getting started with authenticated TLS {#getting-started}

This example runs two independent instances of one native C++ program. The receiver binds an OS-assigned loopback port and writes that port to a small `ready` file; the sender reads it, connects by IP, and verifies the receiver certificate against the DNS identity `peer.example`. A disposable CA is generated locally and is the sender's only trust anchor. Neither peer exchanges application plaintext until its explicit handshake succeeds.

The certificate files below are for local learning only. Generate fresh material, keep private keys outside version control, and delete it after use. These steps do not change system trust. The native target requests the `TLS` SDK component; TLS and Network libraries come from the selected Vix SDK.

### Before the full program {#getting-started--before-the-full-program}

Start with a trust decision. The client below expects the DNS service `peer.example` and trusts only a project-local CA. This is a **fragment**, not a standalone program; creating the configuration validates and loads the CA but does not contact or authenticate a server.

```cpp
vix::tls::TlsClientOptions client_options;
client_options.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
client_options.use_system_trust = false;
client_options.ca_file = "certs/ca.pem";
auto client_config = vix::tls::TlsClientConfig::create(client_options);
```

The server instead loads its certificate chain and matching private key. Its handshake will not authenticate clients because this API does not request client certificates.

```cpp
vix::tls::TlsServerOptions server_options;
server_options.certificate_chain_file = "certs/server.pem";
server_options.private_key_file = "certs/server.key";
auto server_config = vix::tls::TlsServerConfig::create(server_options);
```

Next, Network establishes TCP. [`create_client()`](/docs/reference/tls/types/tlschannel/#create-client) or [`create_server()`](/docs/reference/tls/types/tlschannel/#create-server) transfers that connected transport to TLS. Drive the lazy [`handshake()`](/docs/reference/tls/types/tlschannel/#handshake) with [`network::run()`](/docs/reference/network/functions/run/) and inspect both the outer `Result` and inner `Completion`. Only a successful handshake permits application data. [`send()`](/docs/reference/tls/types/tlschannel/#send) writes bytes, while [`receive()`](/docs/reference/tls/types/tlschannel/#receive) may yield any positive fragment. Finish with [`shutdown()`](/docs/reference/tls/types/tlschannel/#shutdown) for authenticated bidirectional closure or [`close()`](/docs/reference/tls/types/tlschannel/#close) to abandon the channel.

The complete example below joins those stages, limits each wait, and receives a fixed number of bytes through repeated reads. See [message framing](/docs/domains/tls/#message-framing) for other protocols.


```text
tls-peer/
├── .gitignore
├── vix.toml
├── src/
│   └── main.cpp
└── certs/
    ├── ca.cnf
    ├── server.cnf
    └── server.ext
```

**.gitignore**

```text
.vix/
ready
certs/*.key
certs/*.csr
certs/*.pem
certs/*.srl
```

**vix.toml**

```toml
format = 1

[project]
name = "tls-peer"

[[targets]]
name = "tls-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["TLS"]
```

**certs/ca.cnf**

```text
[req]
prompt = no
distinguished_name = dn
x509_extensions = ca

[dn]
CN = Vix TLS example CA

[ca]
basicConstraints = critical,CA:TRUE
keyUsage = critical,keyCertSign,cRLSign
subjectKeyIdentifier = hash
```

**certs/server.cnf**

```text
[req]
prompt = no
distinguished_name = dn

[dn]
CN = peer.example
```

**certs/server.ext**

```text
[server]
basicConstraints = critical,CA:FALSE
keyUsage = critical,digitalSignature,keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:peer.example
```

Generate the short-lived CA and server credential with the OpenSSL command-line utility. The private key files are generated locally and are intentionally not printed in this documentation. `openssl verify` checks the generated chain before Vix uses it; the Vix client still performs its own verification during the handshake. The system `openssl` utility used for generation need not be the same binary as the OpenSSL 3.5.9 libraries linked into the Vix TLS component.

```bash
openssl req -x509 -newkey rsa:2048 -nodes \
    -keyout certs/ca.key -out certs/ca.pem -days 1 -sha256 \
    -config certs/ca.cnf
openssl req -newkey rsa:2048 -nodes \
    -keyout certs/server.key -out certs/server.csr -sha256 \
    -config certs/server.cnf
openssl x509 -req -in certs/server.csr \
    -CA certs/ca.pem -CAkey certs/ca.key -CAcreateserial \
    -out certs/server.pem -days 1 -sha256 \
    -extfile certs/server.ext -extensions server
openssl verify -CAfile certs/ca.pem certs/server.pem
```

**src/main.cpp**

```cpp
#include <algorithm>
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
#include <vix/network/Address.hpp>
#include <vix/network/Endpoint.hpp>
#include <vix/network/Provider.hpp>
#include <vix/network/TcpListener.hpp>
#include <vix/tls/Errors.hpp>
#include <vix/tls/TlsChannel.hpp>
#include <vix/tls/TlsConfig.hpp>

int main(int argc, char** argv)
{
    using namespace vix::network;
    using namespace vix::tls;

    auto arguments = vix::args(argc, argv);
    if (arguments.empty() || arguments.size() > 2 ||
        (arguments[0] != "receiver" && arguments[0] != "sender") ||
        (arguments[0] == "receiver" && arguments.size() != 1))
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
        auto listening = provider.listen(endpoint.value());
        if (!listening)
        {
            return 5;
        }
        listener.emplace(listening.take());
        std::ofstream ready("ready");
        if (!ready)
        {
            return 6;
        }
        auto local = listener->local_endpoint();
        if (!local)
        {
            return 6;
        }
        ready << local.value().port() << '\n';
        ready.close();
    }
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto transport = receiver
        ? run(provider, listener->accept(options))
        : run(provider, provider.connect(endpoint.value(), options));
    if (!transport || transport.value().status() != vix::CompletionStatus::Success)
    {
        return 7;
    }
    vix::Result<TlsChannel> configured = [&]() -> vix::Result<TlsChannel>
    {
        if (receiver)
        {
            TlsServerOptions settings;
            settings.certificate_chain_file = "certs/server.pem";
            settings.private_key_file = "certs/server.key";
            auto config = TlsServerConfig::create(settings);
            if (!config)
            {
                return config.error();
            }
            return TlsChannel::create_server(transport.take().take(), config.value());
        }
        TlsClientOptions settings;
        settings.expected_peer = {PeerIdentityKind::dns_name,
            arguments.size() == 2 ? std::string(arguments[1]) : "peer.example"};
        settings.ca_file = "certs/ca.pem";
        settings.use_system_trust = false;
        auto config = TlsClientConfig::create(settings);
        if (!config)
        {
            return config.error();
        }
        return TlsChannel::create_client(transport.take().take(), config.value());
    }();
    if (!configured)
    {
        return 8;
    }
    auto channel = configured.take();
    auto retire = [&](int status)
    {
        channel.close();
        if (listener && !listener->close())
        {
            return 16;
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
                return 16;
            }
            std::this_thread::yield();
        }
        return 16;
    };
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto secured = run(provider, channel.handshake(options));
    if (!secured || secured.value().status() != vix::CompletionStatus::Success)
    {
        if (!secured)
        {
            (void)vix::print("handshake outer:", secured.error().message());
        }
        else if (secured.value().status() == vix::CompletionStatus::Failure)
        {
            if (secured.value().error().identity() == peer_identity_mismatch)
            {
                (void)vix::print("handshake rejected: peer identity mismatch");
            }
            else if (secured.value().error().identity() == authentication_failed)
            {
                (void)vix::print("handshake rejected: authentication failed");
            }
            else
            {
                (void)vix::print("handshake rejected:", secured.value().error().message());
            }
        }
        return retire(9);
    }
    const std::string outgoing = receiver ? "ack" : "sample";
    std::array<std::byte, 64> buffer{};
    if (!receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            return retire(10);
        }
    }
    const std::string expected = receiver ? "sample" : "ack";
    std::string text;
    while (text.size() < expected.size())
    {
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto remaining = std::span(buffer.data(),
                                   std::min<std::size_t>(2, expected.size() - text.size()));
        auto received = run(provider, channel.receive(remaining, options));
        if (!received || received.value().status() != vix::CompletionStatus::Success ||
            received.value().value() == 0)
        {
            return retire(11);
        }
        text.append(reinterpret_cast<const char*>(buffer.data()),
                    received.value().value());
    }
    if (!vix::print(receiver ? "receiver received:" : "sender received:", text))
    {
        return retire(12);
    }
    if (receiver)
    {
        auto bytes = std::as_bytes(std::span(outgoing.data(), outgoing.size()));
        options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
        auto sent = run(provider, channel.send(bytes, options));
        if (!sent || sent.value().status() != vix::CompletionStatus::Success)
        {
            return retire(13);
        }
    }
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(5000));
    auto finished = run(provider, channel.shutdown(options));
    if (!finished || finished.value().status() != vix::CompletionStatus::Success)
    {
        return retire(14);
    }
    return retire(0);
}
```

Build once. In one terminal run the receiver, then wait until `ready` appears in the project root. In a second terminal run the sender. The receiver writes its chosen port to `ready`, so there is no fixed port to reserve. The program sets a fresh five-second deadline for the Network accept/connect step and each TLS operation, and handles failed results before accessing completion values. The project format is described in the [`vix.toml` reference](/docs/toolchain/manifests/vix-toml/); see [`vix build`](/docs/toolchain/commands/build/) and [`vix run`](/docs/toolchain/commands/run/) for the commands.

```console
$ openssl verify -CAfile certs/ca.pem certs/server.pem
certs/server.pem: OK
$ vix build --quiet
```

Receiver terminal:

```console
$ vix run tls-peer --quiet --diagnostics=off -- receiver
receiver received: sample
```

Sender terminal, started after the `ready` file appears:

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender
sender received: ack
```

Both tested invocations exited zero on Linux x86-64. The sender checks the receiver's CA chain and expected DNS name. This example does not authenticate the sender to the receiver. The `sample` and `ack` strings are fixed-size application messages: each receive requests at most two remaining bytes and repeats until the expected length is collected. This forces multiple successful receives even on loopback. A single `receive()` is not required to return the whole message. Real protocols must define and validate their own framing and maximum size.

For an identity failure, run a fresh receiver and pass a different expected name to the sender. The sender rejects that handshake; no application message is printed. A failed peer must be retired and a new authenticated connection established before retrying. Do not change the expected identity merely to match an unexpected certificate.

```console
$ vix run tls-peer --quiet --diagnostics=off -- sender wrong.example
handshake rejected: peer identity mismatch
program exited with status 9
```

The receiver is started separately as above for that failure test; its exact failure classification can depend on which alert or transport event it observes. Remove the generated `ready` file and disposable certificates/keys when finished. The example's bounded provider-cleanup loop handles a transient `provider_in_use` result after successful channel shutdown; it does not promise that all remote peers shut down within five seconds.

### Source code {#getting-started--source-code}

- [TlsConfig.hpp](https://github.com/vixcpp/vix/blob/aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0/domains/tls/include/vix/tls/TlsConfig.hpp)

### Related documentation {#getting-started--related-documentation}

- [Message framing](/docs/domains/tls/#message-framing)

### Specifications and external references {#getting-started--specifications-and-external-references}

- [RFC 9525](https://www.rfc-editor.org/info/rfc9525/)
