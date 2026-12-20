# Adresses et points de terminaison

Une adresse IP désigne une position dans la couche réseau ; un point de terminaison associe cette adresse à un port TCP. Aucune de ces valeurs n’ouvre de socket ni ne garantit l’accessibilité. [`Address::parse()`](/docs/reference/network/types/address/#parse) accepte une adresse numérique IPv4 ou IPv6. Il rejette les noms d’hôte : ce domaine n’expose aucune opération publique de recherche DNS ou de résolution de noms. Une adresse IPv6 peut comporter une portée numérique décimale comme `fe80::1%2` ; les noms d’interfaces ne sont pas résolus. `Address::display()` peut normaliser l’écriture de l’adresse et ajoute une portée numérique non nulle. L’égalité compare la famille, les octets de l’adresse et la portée, et non le texte d’origine.

[`Endpoint::create()`](/docs/reference/network/types/endpoint/#create) accepte les ports de 0 à 65535. Le port zéro permet à un socket d’écoute local de demander un port disponible au système d’exploitation ; `listener.local_endpoint()` retourne le résultat. Un appel sortant à `connect()` sur le port zéro échoue avec [`invalid_port`](/docs/reference/network/errors/invalid_port/). Une adresse locale générique sélectionne un ensemble d’interfaces pour l’association, tandis qu’une adresse de boucle locale limite l’exemple aux communications locales. Une adresse générique associée ne désigne pas une interface distante accessible unique.

Le programme autonome suivant vérifie l’analyse réussie d’une adresse numérique et deux valeurs invalides. Enregistrez-le dans `main.cpp`. Il affiche le port zéro conservé dans le point de terminaison avant la création de tout socket d’écoute.

```cpp
#include <vix/Print.hpp>
#include <vix/network/Address.hpp>

int main()
{
    auto address = vix::network::Address::parse("127.0.0.1");
    if (!address)
    {
        return 1;
    }
    auto endpoint = vix::network::Endpoint::create(address.take(), 0);
    if (!endpoint)
    {
        return 2;
    }
    auto bad_address = vix::network::Address::parse("not-an-address");
    auto bad_port = vix::network::Endpoint::create(endpoint.value().address(), 65536);
    if (bad_address || bad_port)
    {
        return 3;
    }
    return vix::print(endpoint.value().address().display(), endpoint.value().port(),
        bad_address.error().identity() == vix::network::invalid_address,
        bad_port.error().identity() == vix::network::invalid_port) ? 0 : 4;
}
```

```console
$ vix main.cpp
127.0.0.1 0 true true
```

`invalid_address` et `invalid_port` sont des valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) à l’exécution. Les deux valeurs `true` vérifient leurs identités sans comparer le texte des messages, qui dépend de la plateforme. La construction de l’adresse n’a alloué aucun socket natif. Une analyse réussie ne garantit ni l’existence d’une route ni l’identité du pair.

La transcription montre la sortie standard du programme. Lors d’une exécution sans cache, le Toolchain peut également afficher la progression de la compilation sur stderr.

## Code source

- [Déclarations des adresses et points de terminaison](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/include/vix/network/Address.hpp): analyse numérique, valeurs, ports et identités d’erreur.
- [Implémentation des adresses](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network/src/Address.cpp): analyse et formatage.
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
