# Annulation et échéances

[`OperationOptions`](/docs/reference/network/types/operationoptions/) contient un jeton d’annulation du Standard et une échéance monotone facultative. `std::nullopt` signifie qu’aucune échéance n’est fixée. Les opérations démarrées de connexion, d’acceptation, de réception et d’envoi les observent grâce à la progression du fournisseur. Une demande d’annulation peut produire un achèvement `Cancelled`. L’expiration produit `Failure` avec [`timed_out`](/docs/reference/network/errors/timed_out/). Aucune de ces issues n’ordonne la fermeture de la connexion, du socket d’écoute ou du fournisseur, et aucune n’annule un préfixe d’octets déjà accepté.

Le moteur arbitre une issue native, une annulation et une échéance pour produire un seul achèvement terminal. Dans l’implémentation actuelle, un résultat natif déjà observé par le réacteur a priorité sur une annulation ou une échéance en attente. Lorsque ces événements coïncident, leur chronologie et l’ordonnancement peuvent donc déterminer l’issue visible par l’appelant. Une échéance expirée ne garantit pas une heure de réveil exacte, particulièrement si un fournisseur coopératif n’est pas interrogé par `poll()`. Après observation de l’achèvement terminal, l’opération n’utilise plus le tampon emprunté et libère son emplacement directionnel ; l’appelant ne peut le réutiliser ou le libérer qu’à ce moment.

Ce programme complet démarre une acceptation avec une échéance courte et sans pair entrant, puis une seconde acceptation avec un jeton déjà annulé. Chaque issue est traitée comme un achèvement. Il vérifie aussi que l’arrêt du fournisseur est refusé tant que le socket d’écoute reste ouvert.

Enregistrez le programme dans `main.cpp` dans un répertoire de travail vide :

```cpp
#include <vix/Cancellation.hpp>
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
    OperationOptions options;
    options.deadline = vix::Deadline::after(vix::Duration::milliseconds(30));
    auto observed = run(provider, listener.accept(options));
    if (!observed)
    {
        return 5;
    }
    bool expired = observed.value().status() == vix::CompletionStatus::Failure &&
        observed.value().error().identity() == timed_out;
    vix::CancellationSource stop;
    (void)stop.request_cancel();
    OperationOptions cancelled_options;
    cancelled_options.cancellation = stop.token();
    auto cancelled_accept = run(provider, listener.accept(cancelled_options));
    bool cancelled = cancelled_accept &&
        cancelled_accept.value().status() == vix::CompletionStatus::Cancelled;
    auto held = provider.shutdown();
    bool dependency_reported = !held && held.error().identity() == provider_in_use;
    if (!listener.close() || !provider.shutdown())
    {
        return 6;
    }
    return vix::print("accept timed out:", expired, "cancelled:", cancelled,
        "provider held:", dependency_reported) ? 0 : 7;
}
```

```console
$ vix main.cpp
accept timed out: true cancelled: true provider held: true
```

La transcription montre le résultat testé sur Linux, et non une garantie universelle de réveil après 30 ms. Une exécution directe sans cache peut également afficher la progression de la compilation sur stderr. L’appelant doit choisir une échéance selon ses propres besoins et traiter aussi une acceptation réussie si un pair arrive au moment de l’expiration. L’acceptation avec jeton déjà annulé a retourné un achèvement `Cancelled`. L’échec de `provider.shutdown()` qui suit est [`provider_in_use`](/docs/reference/network/errors/provider_in_use/) ; après `listener.close()`, l’arrêt réussit. Un `CancellationSource` peut aussi demander l’annulation par l’intermédiaire d’un jeton, y compris depuis un autre thread, mais un fournisseur coopératif doit toujours progresser sur son thread propriétaire pour l’observer.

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
