## Premiers pas {#getting-started}

Une connexion TCP transporte des octets entre deux points de terminaison. Ce premier programme conserve les deux extrémités dans un seul processus et lie le socket d’écoute à la boucle locale IPv4 : il n’ouvre donc pas de service sur les interfaces externes. Il demande au système d’exploitation un port libre au lieu de supposer qu’un port fixe est disponible.

Distinguez les responsabilités avant de lire le code : une [`Address`](/docs/reference/network/types/address/) représente une adresse IP numérique, un [`Endpoint`](/docs/reference/network/types/endpoint/) associe adresse et port, un [`TcpListener`](/docs/reference/network/types/tcplistener/) accepte une connexion, et chaque [`TcpConnection`](/docs/reference/network/types/tcpconnection/) transporte des octets dans un ou deux sens. Le [`Provider`](/docs/reference/network/types/provider/) fait progresser les opérations. Aucun de ces types n’analyse un protocole applicatif à votre place.

### Échanger des octets sur la boucle locale {#getting-started--exchange-bytes-on-loopback}

Enregistrez le programme complet sous `main.cpp`, puis utilisez [l’exécution directe d’un fichier source](/docs/toolchain/commands/run/). Le SDK installé fournit Network pour cette commande.

**main.cpp**

```cpp
#include <algorithm>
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
    std::array<std::byte, 2> buffer{};
    std::string received;
    while (received.size() < message.size())
    {
        auto space = std::span<std::byte>{buffer}.first(
            std::min(buffer.size(), message.size() - received.size()));
        auto receiving = run(provider, receiver.receive(space));
        if (!receiving)
        {
            return 9;
        }
        auto completion = receiving.take();
        if (completion.status() != vix::CompletionStatus::Success)
        {
            return 10;
        }
        const std::size_t count = completion.value();
        if (count == 0)
        {
            return 11;
        }
        received.append(reinterpret_cast<const char*>(buffer.data()), count);
    }
    auto sender_closed = sender.close();
    auto receiver_closed = receiver.close();
    auto listener_closed = listener.close();
    auto provider_closed = provider.shutdown();
    if (!sender_closed || !receiver_closed || !listener_closed || !provider_closed)
    {
        return 12;
    }
    return vix::print(received) ? 0 : 13;
}
```

```console
$ vix main.cpp
sample
```


Le socket d’écoute reçoit le port zéro dans [`Endpoint::create()`](/docs/reference/network/types/endpoint/#create) ; [`local_endpoint()`](/docs/reference/network/types/tcplistener/#local-endpoint) fournit le port réel après l’association. [`connect()`](/docs/reference/network/types/provider/#connect) et [`accept()`](/docs/reference/network/types/tcplistener/#accept) construisent des opérations différées. [`run()`](/docs/reference/network/functions/run/) démarre chacune et attend son [`Completion`](/docs/reference/standard/types/completion/) terminal. Le [`Result`](/docs/reference/standard/types/result/) extérieur et l’achèvement intérieur sont examinés séparément.

L’émetteur fournit six octets alors que le tampon de réception n’en contient que deux. La boucle avance selon le nombre d’octets retourné et ne s’arrête qu’après les six octets ; cet exemple vérifie ainsi plusieurs lectures. TCP peut découper ou regrouper les envois différemment lors d’autres exécutions. La réussite de [`send()`](/docs/reference/network/types/tcpconnection/#send) signifie que le socket local a accepté les octets, pas qu’une application distante les a traités.

L’exécution observée sous Linux x86-64 avec Vix 3.0.2 s’est terminée avec le code zéro et a affiché `sample`. La progression de la compilation peut apparaître séparément sur stderr. Le port n’est pas imprimé car le système d’exploitation le choisit. Chaque connexion et le socket d’écoute sont fermés avant l’arrêt du fournisseur. Chaque appel de nettoyage s’exécute indépendamment : un premier échec de fermeture n’empêche pas les suivants.

### Pour continuer {#getting-started--continue}

- [Adresses et points de terminaison](/docs/domains/network/#addresses-and-endpoints) explique IPv4, IPv6 et le choix des ports.
- [Fournisseurs et progression](/docs/domains/network/#providers-and-progress) explique l’exécution en arrière-plan et coopérative.
- [Flux et délimitation](/docs/domains/network/#streams-and-framing) explique comment définir les frontières des messages au-dessus de TCP.
- [Connexions et sockets d’écoute](/docs/domains/network/#connections-and-listeners) approfondit leur cycle de vie.
- [Client et serveur](/docs/domains/network/#client-and-server) déplace l’échange vers deux cibles exécutables natives.
