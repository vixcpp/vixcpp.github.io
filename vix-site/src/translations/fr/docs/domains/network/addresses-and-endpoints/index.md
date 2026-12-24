## Adresses et points de terminaison {#addresses-and-endpoints}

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

### Choisir une adresse délibérément {#addresses-and-endpoints--choose-an-address-deliberately}

| Objectif | IPv4 | IPv6 | Effet |
| --- | --- | --- | --- |
| Communication locale | `127.0.0.1` | `::1` | Associe ou cible l’interface de boucle locale. |
| Écoute sur les interfaces admissibles | `0.0.0.0` | `::` | Peut exposer le socket d’écoute au-delà de l’hôte local. |

Une adresse générique sert à l’association locale, pas à désigner un service distant ordinaire. Le système et sa configuration déterminent la disponibilité d’IPv6 et l’éventuelle réception IPv4 par un socket d’écoute IPv6 générique. Ne déduisez pas une accessibilité double pile d’une valeur [`Address`](/docs/reference/network/types/address/) seule.

[`Address::parse()`](/docs/reference/network/types/address/#parse) n’accepte que du texte numérique. Un suffixe de zone IPv6 doit être un identifiant de portée numérique décimal ; les noms d’interfaces ne sont pas résolus. `display()` peut normaliser l’écriture et n’est pas tenu de reproduire l’entrée. L’égalité compare la famille, les octets et l’identifiant de portée stockés. Un [`Endpoint`](/docs/reference/network/types/endpoint/) possède son adresse et un port de 16 bits. Son accesseur `address()` retourne une référence liée à sa durée de vie. Le port zéro est valide lors de la construction d’une demande d’écoute, mais un [`connect()`](/docs/reference/network/types/provider/#connect) distant exige un port non nul.
