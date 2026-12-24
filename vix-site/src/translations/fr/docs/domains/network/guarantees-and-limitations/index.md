## Garanties et limitations de Network {#guarantees-and-limitations}

Network dans Vix 3.0.2 fournit des valeurs d’adresses IPv4 et IPv6 numériques, des sockets d’écoute et connexions TCP, ainsi que des opérations à consommateur unique dont un fournisseur assure la progression. La [référence API](/docs/reference/network/) précise les déclarations individuelles. Cette page rassemble les limites utiles à la conception d’un protocole ou d’un service durable.

### Transport et responsabilités de l’application {#guarantees-and-limitations--transport-and-application-responsibilities}

| Network fournit | L’application définit |
| --- | --- |
| Des octets ordonnés dans chaque sens d’une connexion TCP établie. | La délimitation, l’encodage, les limites de taille et la validation du protocole. |
| Un achèvement pour chaque envoi ou réception démarré. | Les règles de reprise lorsqu’un envoi échoué a pu transmettre un préfixe. |
| Une réussite de l’envoi quand son tampon entier est accepté localement. | Une confirmation de réception ou de traitement distant si nécessaire. |
| Une demande de file d’attente des connexions. | L’admission, les limites de connexions actives et la capacité de traitement. |
| Des jetons d’annulation et des échéances pour les opérations. | La progression et l’observation de l’issue terminale avant de libérer les tampons. |

Un appel réussi à [`receive()`](/docs/reference/network/types/tcpconnection/#receive) avec un tampon non vide qui retourne zéro signale la fin du flux dans ce sens. Zéro avec un tampon vide ne le signifie pas. Ni une lecture courte ni un envoi réussi ne définit une frontière de message. [Flux et délimitation](/docs/domains/network/#streams-and-framing) explique l’analyse bornée.

### Exécution et ressources {#guarantees-and-limitations--execution-and-resources}

[`Provider::create()`](/docs/reference/network/types/provider/#create) fait progresser les opérations en arrière-plan. Un fournisseur créé avec [`create_cooperative()`](/docs/reference/network/types/provider/#create-cooperative) exige des appels à [`poll()`](/docs/reference/network/types/provider/#poll) sur son thread propriétaire, ou un appel coopératif à `run()` lorsque celui-ci est pris en charge. Sans progression, les E/S, annulations et échéances en attente ne sont pas observées. [`run()`](/docs/reference/network/functions/run/) bloque et peut refuser une exécution réentrante. Une [`Operation<T>`](/docs/reference/network/types/operation/) possède un seul consommateur ; un awaiter démarré mais incomplet doit rester vivant. Voir [propriété et concurrence](/docs/domains/network/#ownership-and-concurrency).

Un envoi et une réception peuvent être actifs sur une connexion. Une deuxième opération simultanée dans le même sens viole le contrat. Une seule acceptation peut être active sur un socket d’écoute. Le fournisseur coopératif et ses ressources restent liés à leur thread propriétaire. Ces règles ne rendent pas les données applicatives partagées arbitrairement sûres entre threads. Les tampons empruntés restent valides jusqu’à l’achèvement terminal.

### Périmètre {#guarantees-and-limitations--scope}

Network n’expose ni résolution DNS, ni datagrammes UDP, ni délimitation automatique des messages, ni authentification du pair, ni chiffrement, ni ordonnanceur général, ni pool de connexions, ni politique applicative de contre-pression. [TLS](/docs/domains/tls/) traite le transport sécurisé lorsque ses contrats s’appliquent ; l’authentification applicative et la validation du protocole restent à concevoir. [`shutdown_write()`](/docs/reference/network/types/tcpconnection/#shutdown-write) arrête seulement l’envoi local ; [`close()`](/docs/reference/network/types/tcpconnection/#close) libère la ressource de connexion. Aucun de ces appels ne prouve un traitement distant ou un stockage durable. Voir [arrêt et nettoyage](/docs/domains/network/#shutdown-and-cleanup).

Les limites natives de sockets, de mémoire, de threads et de temps dépendent de la plateforme et de la charge. Network ne promet ni nombre universel de connexions, ni latence, ni borne mémoire, ni instant exact de réveil sur échéance. Voir [limites de ressources](/docs/domains/network/#resource-limits) et [plateformes](/docs/domains/network/#platform-support). Les identités d’erreur appartiennent à `vix.network` et figurent dans la [référence des erreurs](/docs/reference/network/errors/) ; un même état natif peut être classé différemment selon le fournisseur.
