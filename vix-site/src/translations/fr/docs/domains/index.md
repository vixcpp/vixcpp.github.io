# Domaines

Un Domaine Vix est un ensemble cohérent d’interfaces C++ consacré à une capacité du développement de logiciels natifs. Il définit ses opérations, leurs ressources, leurs erreurs et son périmètre de prise en charge. Il utilise les concepts du [Standard](/docs/standard/) lorsqu’ils conviennent, sans imposer de framework applicatif.

Un compilateur, un outil CLI, une bibliothèque, une application système ou un service réseau peut choisir les capacités dont il a besoin. Files, par exemple, renvoie [`Result`](/docs/reference/standard/types/result/) et [`Error`](/docs/reference/standard/types/error/) pour ses opérations synchrones. Concurrency utilise [`Completion`](/docs/reference/standard/types/completion/) pour les issues terminales du travail. La présence de l’annulation et des échéances dans le Standard ne signifie pas que chaque opération d’un Domaine les accepte.

## Choisir une capacité

| Domaine | Responsabilité | Guides | Référence API |
| --- | --- | --- | --- |
| Files | Chemins, fichiers, répertoires et métadonnées ; opérations synchrones. | [Files](/docs/domains/files/) | [Référence Files](/docs/reference/files/) |
| Process | Lancement et observation des processus enfants natifs et de leurs flux. | [Process](/docs/domains/process/) | [Référence Process](/docs/reference/process/) |
| Network | Connexions TCP, sockets d’écoute et opérations réseau. | [Network](/docs/domains/network/) | [Référence Network](/docs/reference/network/) |
| Concurrency | Admission bornée du travail, exécution et coordination. | [Concurrency](/docs/domains/concurrency/) | [Référence Concurrency](/docs/reference/concurrency/) |
| TLS | Authentification et chiffrement d’une connexion Network. | [TLS](/docs/domains/tls/) | [Référence TLS](/docs/reference/tls/) |
| HTTP | Messages et échanges HTTP/1.1 sur Network. | [HTTP](/docs/domains/http/) | [Référence HTTP](/docs/reference/http/) |

Les guides expliquent comment concevoir un logiciel avec chaque capacité. Les pages API présentent les déclarations, la propriété, les échecs et les interfaces associées. La section [plateformes prises en charge](/docs/platforms/) distingue disponibilité et qualification selon l’hôte et la cible.

## Dépendances et composition

Le SDK Vix 3.0.2 déclare les relations directes suivantes entre bibliothèques. Les dépendances publiques d’édition de liens sont transmises aux consommateurs ; les dépendances privées des fournisseurs ne sont acquises que lorsque leur composant est sélectionné.

| Composant | Dépendances Vix directes | Autres dépendances et sélection |
| --- | --- | --- |
| Files | Standard | Fournisseur natif de système de fichiers. |
| Process | Standard, Files | Fournisseur natif de processus. |
| Network | Standard | Fournisseur réseau natif ; bibliothèques de plateforme si nécessaires. |
| Concurrency | Standard | Mécanismes natifs de threads si nécessaires. |
| TLS | Network, Standard | Composant SDK distinct doté d’un fournisseur OpenSSL. |
| HTTP | Network, Standard | Composant SDK distinct ; HTTP sans TLS ne requiert ni TLS ni OpenSSL. |
| Intégration HTTPS | HTTP, TLS | Composition distincte, qui reçoit aussi leurs dépendances transitives. |

Ces relations entre bibliothèques n’imposent pas une pile applicative. Process dépend de Files, mais Files ne dépend pas de Process. HTTP peut être sélectionné sans TLS ; HTTPS nécessite les deux. Les composants TLS et HTTP sont sélectionnés séparément et ont chacun leur [disponibilité et leur qualification](/docs/platforms/). Le SDK contient aussi du code d’intégration privé, qui ne constitue pas une API publique supplémentaire.

Dans le [manifeste d’un projet natif](/docs/toolchain/manifests/vix-toml/#field-targets-sdk), indiquez uniquement les composants SDK utilisés par une cible. Un exécutable peut placer `Files` dans `targets.sdk.private` ; une bibliothèque réutilisable l’expose dans `targets.sdk.public` seulement si ses consommateurs ont besoin de Files dans son interface publique. Le [guide du système de construction](/docs/toolchain/build-system/) explique la transmission des dépendances de cible et le [guide des distributions SDK](/docs/toolchain/distributions/) précise la disponibilité des composants. La compatibilité CMake utilise ses propres noms de composants et ne modifie pas le modèle du manifeste natif.
