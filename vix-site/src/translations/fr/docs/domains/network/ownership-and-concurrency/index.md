# Propriété, durée de vie et opérations simultanées

`Address` et `Endpoint` possèdent leurs données et peuvent être copiés. `Endpoint::address()` retourne une référence empruntée, valide uniquement tant que l’objet point de terminaison reste vivant et n’a pas été déplacé. `Provider`, `TcpListener` et `TcpConnection` sont des handles propriétaires, déplaçables par construction mais non copiables ; leur affectation par déplacement n’est pas disponible. Après un déplacement, la source n’est plus utilisable pour de nouvelles E/S réseau. Certains appels de nettoyage réussissent sur des sockets d’écoute ou connexions déplacés, mais cela ne rend pas leurs autres méthodes valides.

`Operation<T>` n’a qu’un consommateur. Elle démarre lorsqu’elle est déplacée dans `run()` ou consommée comme rvalue par `co_await`. Son `Awaiter` imbriqué possède l’état de l’opération et son mécanisme de démarrage pendant la suspension. Détruire un awaiter démarré mais incomplet viole le contrat de durée de vie ; l’implémentation actuelle termine le programme. Un achèvement terminal peut coïncider avec une continuation en file d’attente ; l’implémentation gère l’abandon d’un awaiter terminal qui n’a pas encore repris. Conservez la trame de la coroutine et tout tampon emprunté jusqu’à l’issue terminale de l’opération. Déplacer ou détruire un objet de connexion public pendant qu’un autre thread l’utilise exige toujours une synchronisation par l’application.

| Ressource partagée | Chevauchement pris en charge | Limite exigeant une coordination |
| --- | --- | --- |
| Une connexion | Une réception et un envoi actifs peuvent progresser ensemble. | Une seconde réception active ou un second envoi actif viole le contrat et peut terminer le programme. Aucun ordre n’est garanti pour des écritures indépendantes tentées simultanément. |
| Un socket d’écoute | Une connexion acceptée est indépendante des acceptations ultérieures. | Une seule acceptation active par socket d’écoute ; une fermeture retourne entre-temps `operation_in_progress` tant que l’opération n’a pas atteint son issue terminale. |
| Tampon d’envoi emprunté | L’appelant en conserve la propriété. | Conservez les octets valides et inchangés jusqu’à l’achèvement terminal. |
| Tampon de réception emprunté | L’appelant en conserve la propriété. | Conservez le stockage valide et modifiable, sans accès concurrent incompatible, jusqu’à l’achèvement terminal. |
| Fournisseur coopératif | Son thread propriétaire appelle `poll()`, exécute les opérations, utilise les ressources et les détruit. | Un déplacement ne transfère pas la propriété du thread ; une utilisation entre threads est rejetée ou peut violer les contrats de destruction. |
| Fournisseur d’arrière-plan | Le réacteur et les travailleurs de continuation peuvent faire progresser des opérations distinctes. | L’état applicatif partagé exige toujours la synchronisation C++ ordinaire ; un achèvement Network ne rend pas sûres des courses sur les données non synchronisées. |

Lorsqu’un composant de transport de niveau supérieur prend la propriété exclusive d’une connexion TCP, les opérations publiques ordinaires sur ce transport réservé peuvent rapporter [`transport_owned`](/docs/reference/network/errors/transport_owned/). Ce mécanisme interne d’emprunt exclusif n’est pas une API d’extension publique. Ne libérez pas un objet connexion ni son fournisseur tant qu’une opération en cours en dépend.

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
