# Premiers pas

Ce programme unique crée un socket d’écoute sur l’adresse IPv4 de boucle locale, demande un port disponible au système d’exploitation, se connecte à ce port et accepte la connexion. Les deux points de terminaison restent dans le même processus pour cet exemple local. La même API peut communiquer avec un exécutable distinct qui respecte le protocole d’octets attendu. Enregistrez le code suivant dans `main.cpp` :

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
$ vix main.cpp
sample true
```

La CLI installée fournit le composant SDK Network pendant l’exécution directe du fichier source ; aucune configuration TLS ou HTTP n’est nécessaire. `Address::parse()` et `Endpoint::create()` n’effectuent aucune E/S réseau. `listen()` associe l’adresse de manière synchrone ; `local_endpoint()` retourne le port effectivement choisi. `connect()` et `accept()` ne démarrent que lorsque leurs opérations sont consommées par `run()`. Le `Result` extérieur vérifie l’admission par l’exécuteur ; le `Completion` intérieur vérifie l’opération réseau.

L’émetteur fournit six octets. Le succès de `send()` indique que les six ont été acceptés localement. Le récepteur utilise le nombre d’octets réellement retourné pour construire son texte. Après `shutdown_write()`, la prochaine réception non vide observe zéro octet et affiche `true` pour la fin de flux. Ce résultat local ne prouve pas que chaque lecture réseau fournit un message applicatif complet. Les deux connexions et le socket d’écoute sont fermés explicitement avant l’arrêt du fournisseur. Le numéro de port n’est pas affiché, car le système d’exploitation le choisit.

La commande testée a quitté avec le code zéro sur Linux x86-64. La transcription montre la sortie standard du programme ; lors d’une exécution sans cache, le Toolchain peut aussi afficher la progression de la compilation sur stderr.

## Code source

- [Déclarations publiques du fournisseur et des opérations](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Provider.hpp): lancement, progression et exécution synchrone.
- [Déclarations des connexions TCP](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/TcpConnection.hpp): transfert des flux et fermeture.
- [Implémentation de Network](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Network.cpp): comportement des connexions, sockets d’écoute et opérations.
- [Implémentation du moteur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Engine.cpp): disponibilité, échéances, continuations et arrêt.

## Documentation associée

- [Présentation de Network](/docs/domains/network/)
- [Référence API de Network](/docs/reference/network/)
- [Standard de Vix](/docs/standard/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Plateformes prises en charge](/docs/domains/network/platform-support/)
- [Diagnostics](/docs/diagnostics/)
