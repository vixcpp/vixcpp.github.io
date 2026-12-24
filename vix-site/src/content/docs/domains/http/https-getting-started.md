## An authenticated HTTP exchange {#https-getting-started}

This example uses the same HTTP/1.1 request and response model as the plain TCP example. The sender connects to a loopback IP address but expects the certificate DNS identity `peer.example`. A disposable CA certificate is its only trust anchor. `https_exchange()` completes TCP connection and verified TLS handshake before it transmits the HTTP request. The receiver uses its certificate and private key to accept one HTTPS session. It does not authenticate the sender as a client.

Generate fresh short-lived test credentials. Keep private keys outside version control and remove them after use. This example does not alter system trust or disable verification.

```text
https-peer/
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
name = "https-peer"

[[targets]]
name = "https-peer"
kind = "executable"
sources = ["src/main.cpp"]

[targets.sdk]
private = ["HTTPS"]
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

The native target selects `HTTPS`, which composes HTTP, TLS and Network from the installed SDK. The OpenSSL command-line utility below generates disposable material; the Vix TLS component itself requires its version-matched OpenSSL provider at build and runtime. The locally generated CA is trusted only by this client configuration.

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

```console
$ openssl verify -CAfile certs/ca.pem certs/server.pem
certs/server.pem: OK
```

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
#include <vix/http/Https.hpp>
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
    if (receiver)
    {
        vix::tls::TlsServerOptions settings;
        settings.certificate_chain_file = "certs/server.pem";
        settings.private_key_file = "certs/server.key";
        auto config = vix::tls::TlsServerConfig::create(settings);
        if (!config)
        {
            return retire(7);
        }
        auto prepared = https_accept(provider, *listener, config.value());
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
    vix::tls::TlsClientOptions settings;
    settings.expected_peer = {vix::tls::PeerIdentityKind::dns_name, "peer.example"};
    settings.ca_file = "certs/ca.pem";
    settings.use_system_trust = false;
    auto config = vix::tls::TlsClientConfig::create(settings);
    if (!config)
    {
        return retire(7);
    }
    auto prepared = https_exchange(provider, endpoint.value(), request, config.value());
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

Build once, start the receiver, then start the sender after the project-local `ready` file appears. Both tested programs exited zero on Linux x86-64. The receiver uses an OS-assigned loopback port, so no fixed port is required. The certificate DNS name and the TCP destination are deliberately separate.

```console
$ vix build --quiet
```

Receiver terminal:

```console
$ vix run https-peer --quiet --diagnostics=off -- receiver
receiver target: /sample
```

Sender terminal:

```console
$ vix run https-peer --quiet --diagnostics=off -- sender
sender status: 200 body: OK
```

The sender's completed operation includes server-chain and expected-name verification under its TLS configuration; the printed HTTP status is a protocol value. The HTTP `Host` field is not the certificate identity check. If trust or name verification fails, do not send a plaintext retry or weaken verification. A failed operation can leave the remote side with partial protocol work; inspect its actual result and retire the session. Remove the `ready` file and generated certificates and private keys when finished.

### Source code {#https-getting-started--source-code}

- [HTTPS public declarations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Https.hpp): authenticated exchange and session API.
- [HTTPS implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpsApi.cpp): TLS composition and lifecycle.
- [TLS configuration](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/tls/src/TlsConfig.cpp): trust and expected identity.

### Related documentation {#https-getting-started--related-documentation}

- [HTTP overview](/docs/domains/http/)
- [HTTPS and security](/docs/domains/http/#https-and-security)
- [TLS configuration and trust](/docs/domains/tls/#configuration-and-trust)
- [TLS peer identity](/docs/domains/tls/#certificates-and-identity)
- [HTTPS API reference](/docs/reference/http/functions/https_exchange/)

### Specifications and external references {#https-getting-started--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): message framing.
- [Service identity in TLS, RFC 9525](https://www.rfc-editor.org/info/rfc9525/): background for reference identities.
