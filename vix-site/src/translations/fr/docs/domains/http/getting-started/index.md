## Premiers pas avec un échange HTTP {#getting-started}

Ce projet exécute un programme dans deux rôles. Le destinataire écoute sur un port de bouclage attribué par le système d’exploitation et écrit ce port dans un fichier `ready`. L’expéditeur lit le port, envoie une requête `GET /sample` et reçoit une `Response` qui possède ses données. Ici, HTTP fonctionne sur TCP en clair ; utilisez la [composition HTTPS](/docs/domains/http/#https-and-security) distincte lorsque la confidentialité et l’authentification du serveur sont nécessaires. Dans cet exemple, le champ `Host` est une métadonnée HTTP, non un contrôle de l’identité TLS.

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

La cible sélectionne le composant `HTTP` du SDK natif installé ; le graphe de dépendances du composant lie Network et Standard. Aucun fichier CMake ni configuration OpenSSL n’est nécessaire pour HTTP en clair.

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

Construisez le programme une fois. Lancez le destinataire dans un terminal. Lorsque `ready` apparaît, lancez l’expéditeur dans un autre terminal depuis le même répertoire du projet. Les deux processus testés se sont terminés avec le code zéro sous Linux x86-64. Après l’échange, le programme ferme sa session serveur ponctuelle, sa socket d’écoute et son fournisseur. Le destinataire et l’expéditeur n’affichent leur résultat qu’après avoir observé la réussite des opérations.

```console
$ vix build --quiet
```

Terminal du destinataire :

```console
$ vix run http-peer --quiet --diagnostics=off -- receiver
receiver target: /sample
```

Terminal de l’expéditeur :

```console
$ vix run http-peer --quiet --diagnostics=off -- sender
sender status: 200 body: OK
```

L’expéditeur définit explicitement le champ `Host` HTTP/1.1. S’il l’omet, `exchange()` rejette la requête pendant la préparation avec [`invalid_message`](/docs/reference/http/errors/invalid_message/) avant d’envoyer un octet. Cette validation est distincte de la connexion au point de terminaison choisi.

Supprimez le fichier `ready` généré après utilisation. Le port et l’ordonnancement relatif des deux processus peuvent varier ; le message protocolaire et les valeurs affichées sont fixes pour cet exemple. La page [Interopérabilité et prise en charge des plateformes](/docs/domains/http/#interoperability-and-platform) décrit séparément la validation avec un pair indépendant.

### Code source {#getting-started--source-code}

- [Déclarations publiques HTTP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/include/vix/http/Http.hpp): valeurs des messages et opérations d’échange et de session.
- [API HTTP implementation](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/HttpApi.cpp): validation, copies et progression des opérations ponctuelles.
- [Analyseur HTTP/1](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/http/src/Http1.cpp): syntaxe et délimitation.

### Documentation associée {#getting-started--related-documentation}

- [Présentation de HTTP](/docs/domains/http/)
- [Messages et en-têtes](/docs/domains/http/#messages-and-headers)
- [Sessions et exécution](/docs/domains/http/#sessions-and-execution)
- [Référence API de HTTP](/docs/reference/http/)
- [Domaine Network](/docs/domains/network/)

### Spécifications et références externes {#getting-started--specifications-and-external-references}

- [Sémantique HTTP, RFC 9110](https://www.rfc-editor.org/info/rfc9110/): sémantique des requêtes et des réponses.
- [HTTP/1.1, RFC 9112](https://www.rfc-editor.org/info/rfc9112/): messages sur le réseau et délimitation.
