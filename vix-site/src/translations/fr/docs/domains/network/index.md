# Network

Le domaine Network est une base générale pour la communication entre points de terminaison IP. Il représente les adresses numériques et les points de terminaison TCP, crée des sockets d’écoute et des connexions sortantes, puis transfère des octets par des flux TCP. Il est indépendant de tout protocole applicatif. L’API publique ne résout pas les noms d’hôte et n’expose pas de datagrammes UDP.

Network utilise les résultats, erreurs, achèvements, annulations et échéances du [Standard](/docs/standard/). Un [`Provider`](/docs/reference/network/types/provider/) possède le moteur réseau. Il peut faire progresser les opérations sur des threads d’arrière-plan ou par des appels explicites et coopératifs à `poll()`. Une [`Operation<T>`](/docs/reference/network/types/operation/) est une opération asynchrone à consommateur unique ; [`run()`](/docs/reference/network/functions/run/) permet de l’utiliser depuis du code synchrone. La construction et l’édition de liens avec Network ne nécessitent ni le domaine Concurrency, ni une cible TLS ou HTTP.

Cette documentation examine la révision source [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/network). Les exemples complets ont été exécutés avec `vix 3.0.0-dev.127227c` installé sur Linux x86-64. La disponibilité du code source sur une autre plateforme n’y établit pas la même validation à l’exécution.

## Modèle de communication

```text
Address + port -> Endpoint
                    |
Provider.listen() -> TcpListener --accept()--> TcpConnection
Provider.connect() --------------------------> TcpConnection
                                               | send()/receive()
                                               v
                                          ordered byte stream
```

Une [`Address`](/docs/reference/network/types/address/) et un [`Endpoint`](/docs/reference/network/types/endpoint/) sont des valeurs, pas des sockets. `listen()` associe un point de terminaison local ; le port zéro demande un port au système d’exploitation. `connect()` cible un port distant non nul. `accept()` transfère chaque connexion acceptée à l’appelant. Une fois la connexion établie, TCP ordonne les octets dans chaque direction sans préserver les limites des messages applicatifs.

Un achèvement réussi de `send()` signifie que le socket local a accepté l’intégralité du tampon fourni. Il ne garantit pas que l’application distante a reçu ou traité ces octets. Un appel réussi à `receive()` peut retourner moins d’octets que demandé. Avec un tampon non vide, zéro signifie la fin du flux dans le sens de réception. L’annulation, l’expiration d’une échéance, la fermeture et un échec du transport restent des issues distinctes.

## Lire les contrats

- [Premiers pas](/docs/domains/network/getting-started/) présente un échange complet en boucle locale.
- [Adresses et points de terminaison](/docs/domains/network/addresses-and-endpoints/) explique l’analyse numérique, la portée IPv6 et les ports.
- [Fournisseurs et progression](/docs/domains/network/providers-and-progress/) décrit l’exécution en arrière-plan, coopérative et synchrone.
- [Connexions et sockets d’écoute](/docs/domains/network/connections-and-listeners/) suit l’association, la connexion et l’acceptation.
- [Flux et délimitation](/docs/domains/network/streams-and-framing/) explique les nombres d’octets transférés et les limites des messages applicatifs.
- [Issues des opérations](/docs/domains/network/operation-outcomes/) distingue l’échec de l’exécuteur, l’achèvement réseau et la progression partielle.
- [Annulation et échéances](/docs/domains/network/cancellation-and-deadlines/) décrit l’arbitrage des issues terminales et la réutilisation des tampons.
- [Propriété et concurrence](/docs/domains/network/ownership-and-concurrency/) définit la durée de vie des objets et les restrictions sur les opérations simultanées.
- [Arrêt et nettoyage](/docs/domains/network/shutdown-and-cleanup/) traite de la fermeture dans un sens, de la libération des ressources et des dépendances du fournisseur.
- [Limites de ressources et programmes de longue durée](/docs/domains/network/resource-limits/) traite de la contre-pression, de l’admission et des politiques applicatives.
- [Limites de sécurité](/docs/domains/network/security/) traite des entrées non fiables, de l’exposition et du transport en clair.
- [Plateformes prises en charge](/docs/domains/network/platform-support/) distingue la disponibilité du code source et les validations de construction et d’exécution.
- [Dépannage](/docs/domains/network/troubleshooting/) relie les échecs observés aux décisions à prendre.
- [Référence API](/docs/reference/network/) répertorie les déclarations publiques et les identités d’erreur.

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
