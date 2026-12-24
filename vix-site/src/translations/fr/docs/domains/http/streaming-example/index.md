## Envoyer une réponse en flux {#streaming-example}

Une session serveur persistante peut exposer l’en-tête d’une requête avant la mise en tampon du corps et envoyer une réponse par fragments bornés. Cet exemple traite une requête, lit son corps vide jusqu’à la fin et envoie `OK` avec une délimitation HTTP/1.1 par fragments. Le client utilise l’API ponctuelle `exchange()` avec tampon ; le choix du traitement en flux côté serveur est indépendant de la manière dont le client reçoit la réponse complète.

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

Construisez le programme une fois. Lancez le destinataire, attendez le fichier `ready` local au projet, puis lancez l’expéditeur depuis le même répertoire. Voici les sorties observées sous Linux x86-64 ; les deux programmes se sont terminés avec le code zéro.

```console
$ vix build --quiet
```

Terminal du destinataire :

```console
$ vix run http-stream --quiet --diagnostics=off -- receiver
receiver target: /sample body bytes: 0
```

Terminal de l’expéditeur :

```console
$ vix run http-stream --quiet --diagnostics=off -- sender
sender body: OK
```

`receive_request_head()` retourne avant l’achèvement du corps. L’appel `read_request_body()` suivant signale `end = true` et zéro octet pour cette requête vide. L’en-tête de réponse choisit une délimitation par fragments, car `begin_response()` ne reçoit pas de longueur connue pour le corps. `write_response_body()` copie les deux octets fournis, puis `finish_response()` émet la délimitation terminale. Le serveur demande la fermeture de la connexion après cette réponse ; il n’entre donc pas dans un autre cycle de requête. La session traite une opération à la fois ; le traitement en flux ne rend pas le corps illimité et n’autorise pas les échanges concurrents. Supprimez `ready` après utilisation.

### Code source {#streaming-example--source-code}

- [Déclarations des sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): opérations en flux et valeurs de résultat.
- [Implémentation des sessions persistantes](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/PersistentSession.cpp): progression de l’état et des fragments.
- [Analyseur et sérialiseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): délimitation du corps et des fragments.

### Documentation associée {#streaming-example--related-documentation}

- [Persistance et traitement en flux](/docs/domains/http/#persistence-and-streaming)
- [Délimitation et limites](/docs/domains/http/#framing-and-limits)
- [API de PersistentServerSession](/docs/reference/http/types/persistentserversession/)
- [Domaine Network](/docs/domains/network/)

### Spécifications et références externes {#streaming-example--specifications-and-external-references}

- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): codage de transfert par fragments et persistance.
