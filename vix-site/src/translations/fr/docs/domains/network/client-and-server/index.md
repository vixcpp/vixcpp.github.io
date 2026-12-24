## Projet client et serveur {#client-and-server}

Le [premier programme Network](/docs/domains/network/#getting-started) utilise un seul processus. Ce projet contient deux exécutables indépendants. Le serveur écoute sur la boucle locale IPv4 et demande un port disponible au système d’exploitation. Le client reçoit ce port réel comme argument. Les deux programmes utilisent un enregistrement applicatif de quatre octets et lisent jusqu’à obtenir les quatre octets : aucun ne suppose qu’une réception TCP conserve la frontière du message.

### Créer le projet natif {#client-and-server--create-the-native-project}

Créez cette arborescence. Le manifeste [`vix.toml`](/docs/toolchain/manifests/vix-toml/) déclare deux cibles exécutables. Chacune sélectionne le composant SDK Network en dépendance privée ; celui-ci apporte sa dépendance publique au Standard. Enregistrez les fichiers comme indiqué.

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


### Construire et exécuter {#client-and-server--build-and-run}

À la racine du projet, lancez [`vix build`](/docs/toolchain/commands/build/) pour construire les deux cibles. Démarrez ensuite le serveur avec [`vix run server`](/docs/toolchain/commands/run/) dans un premier terminal. Lisez le port après `Listening on port:` puis, pendant que le serveur attend, exécutez [`vix run client -- PORT`](/docs/toolchain/commands/run/#program-arguments) dans un second terminal, en remplaçant `PORT` par le nombre affiché par votre serveur. Le premier terminal se termine après l’échange.

Voici les sessions observées sous Linux x86-64 avec Vix 3.0.2. Les durées de compilation et le port attribué changent selon l’exécution. La dernière ligne du serveur est apparue après la connexion du client ; chaque programme s’est terminé avec le code zéro.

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


### Ce que démontre l’échange {#client-and-server--what-the-exchange-establishes}

Le serveur crée un [`TcpListener`](/docs/reference/network/types/tcplistener/) avant la connexion du client. [`local_endpoint()`](/docs/reference/network/types/tcplistener/#local-endpoint) indique le port choisi. Les deux participants utilisent [`run()`](/docs/reference/network/functions/run/) pour consommer les opérations Network et vérifient son [`Result`](/docs/reference/standard/types/result/) extérieur ainsi que le [`Completion`](/docs/reference/standard/types/completion/) terminal. Une seule [`Deadline`](/docs/reference/standard/types/deadline/) absolue est partagée entre les étapes de connexion ou d’acceptation, de réception et d’envoi de chaque programme. La boucle avance du nombre d’octets retourné ; zéro avant quatre octets indique un enregistrement tronqué. Un envoi réussi confirme l’acceptation locale de ses quatre octets, pas leur traitement par l’application distante. Chaque fermeture est appelée séparément avant l’arrêt du fournisseur.

L’exemple utilise `ping` et `pong` de taille fixe pour rendre la règle de délimitation visible. Un véritable protocole doit définir les entrées invalides, les messages multiples, l’authentification si nécessaire, les limites de taille et la reprise après un envoi partiel. Voir [flux et délimitation](/docs/domains/network/#streams-and-framing), [issues des opérations](/docs/domains/network/#operation-outcomes) et [sécurité](/docs/domains/network/#security).
