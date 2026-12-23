# Network

Le domaine Network est une base générale pour la communication entre points de terminaison IP. Il représente les adresses numériques et les points de terminaison TCP, crée des sockets d’écoute et des connexions sortantes, puis transfère des octets par des flux TCP. Il est indépendant de tout protocole applicatif. L’API publique ne résout pas les noms d’hôte et n’expose pas de datagrammes UDP.

Network utilise les résultats, erreurs, achèvements, annulations et échéances du [Standard](/docs/standard/). Un [`Provider`](/docs/reference/network/types/provider/) possède le moteur réseau. Il peut faire progresser les opérations sur des threads d’arrière-plan ou par des appels explicites et coopératifs à `poll()`. Une [`Operation<T>`](/docs/reference/network/types/operation/) est une opération asynchrone à consommateur unique ; [`run()`](/docs/reference/network/functions/run/) permet de l’utiliser depuis du code synchrone. La construction et l’édition de liens avec Network ne nécessitent ni le domaine Concurrency, ni une cible TLS ou HTTP.

Cette section décrit Network dans Vix 3.0.2. Incluez `<vix/network/Provider.hpp>` pour le fournisseur, les ressources TCP et l’exécuteur synchrone ; `<vix/network/Address.hpp>` déclare les adresses et les points de terminaison. L’API appartient à `vix::network`. Dans un projet natif, sélectionnez le composant SDK Network au moyen de [`vix.toml`](/docs/toolchain/manifests/vix-toml/). Network dépend du [Standard](/docs/standard/) ; il ne requiert ni Concurrency, ni TLS, ni HTTP. TLS et HTTP utilisent les fondations réseau lorsque leurs propres contrats s’appliquent.

Un compilateur qui distribue des constructions, un outil de synchronisation, une bibliothèque de protocole binaire ou un service réseau peuvent employer ces mêmes interfaces de transport. Chaque application définit son format de message, sa politique d’admission et ses limites de ressources.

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
- [Client et serveur](/docs/domains/network/client-and-server/) construit deux cibles exécutables indépendantes.
- [Flux et délimitation](/docs/domains/network/streams-and-framing/) explique les nombres d’octets transférés et les limites des messages applicatifs.
- [Issues des opérations](/docs/domains/network/operation-outcomes/) distingue l’échec de l’exécuteur, l’achèvement réseau et la progression partielle.
- [Annulation et échéances](/docs/domains/network/cancellation-and-deadlines/) décrit l’arbitrage des issues terminales et la réutilisation des tampons.
- [Propriété et concurrence](/docs/domains/network/ownership-and-concurrency/) définit la durée de vie des objets et les restrictions sur les opérations simultanées.
- [Arrêt et nettoyage](/docs/domains/network/shutdown-and-cleanup/) traite de la fermeture dans un sens, de la libération des ressources et des dépendances du fournisseur.
- [Limites de ressources et programmes de longue durée](/docs/domains/network/resource-limits/) traite de la contre-pression, de l’admission et des politiques applicatives.
- [Limites de sécurité](/docs/domains/network/security/) traite des entrées non fiables, de l’exposition et du transport en clair.
- [Plateformes prises en charge](/docs/domains/network/platform-support/) distingue la disponibilité du code source et les validations de construction et d’exécution.
- [Dépannage](/docs/domains/network/troubleshooting/) relie les échecs observés aux décisions à prendre.
- [Garanties et limitations](/docs/domains/network/guarantees-and-limitations/) rassemble les limites du contrat.
- [Référence API](/docs/reference/network/) répertorie les déclarations publiques et les identités d’erreur.
