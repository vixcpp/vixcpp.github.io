# Concurrency

Le domaine Concurrency exécute les fonctions C++ soumises sur un groupe borné de threads de travail natifs, dont la propriété est explicite. Son API publique se trouve dans `vix::concurrency`, par `<vix/concurrency/ExecutionResource.hpp>` ou `<vix/concurrency.hpp>`. Le modèle public actuel comprend une ressource d’exécution, un handle pour le travail accepté, des notifications facultatives de disponibilité, l’annulation coopérative et des échéances monotones. Il ne constitue pas un environnement général d’exécution des coroutines.

Ce chapitre décrit la révision source Vix [`1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6`](https://github.com/vixcpp/vix/tree/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency). L’exécutable installé pour les exemples indique `vix 3.0.0-dev.127227c` ; il s’agit de révisions distinctes. La plateforme testée est Linux x86-64. Consultez les [plateformes prises en charge](/docs/domains/concurrency/platform-support/) avant de dépendre d’une autre cible.

## Le problème de programmation

La concurrence permet à des opérations de se chevaucher dans le temps. Le parallélisme signifie que deux opérations s’exécutent réellement au même moment, ce qui exige du matériel et des travailleurs disponibles. Un programme peut être concurrent sur un seul thread en entrelaçant ses opérations ; un programme concurrent peut aussi ne jamais exécuter deux instructions en parallèle. Ce domaine utilise des threads natifs pour les fonctions acceptées, mais la programmation asynchrone en général ne requiert pas un nouveau thread pour chaque opération.

| Distinction | Signification dans ce domaine |
| --- | --- |
| Appel synchrone et travail asynchrone | `submit()` retourne après une décision d’admission ; la fonction acceptée peut se terminer plus tard. Création, soumission, notification d’annulation, attente et arrêt peuvent eux-mêmes bloquer ou prendre des verrous. |
| Tâche et thread | Une fonction acceptée constitue une unité de travail. Un thread de travail peut exécuter plusieurs fonctions successivement ; une tâche n’a pas de thread dédié. |
| Planification et exécution | L’acceptation place le travail sous le contrôle de la ressource. Un travailleur l’exécute plus tard, ou peut même commencer avant le retour de `submit()`. L’admission ne promet pas un achèvement réussi. |
| Suspension et blocage | La fonction ordinaire de ce domaine ne se suspend pas comme une coroutine. Un appel bloquant occupe son travailleur jusqu’à son retour. |
| Achèvement et réussite | Un [`Completion<T>`](/docs/reference/standard/types/completion/) terminal peut contenir une réussite, un échec ou une annulation. `ready()` signifie « terminal », pas « réussi ». |
| Annulation et terminaison | Une demande peut empêcher l’appel d’un travail en attente ou demander la coopération d’une fonction en cours. Elle n’arrête pas de force un thread et n’annule pas les effets déjà produits. |

La sûreté des threads porte sur l’accès concurrent autorisé à un objet et à ses méthodes. La correction logique exige aussi que l’ordre et les transitions d’état du programme soient cohérents. Deux écritures atomiques peuvent ne présenter aucune course de données tout en implémentant un protocole incorrect. À l’inverse, des accès C++ conflictuels non synchronisés créent une course de données au comportement indéfini. Le [chapitre sur la correction](/docs/domains/concurrency/correctness-and-troubleshooting/) distingue ces échecs.

## Le modèle en bref

```text
submit callable -> admission decision -> pending or running work
                                            |
                                    terminal Completion<T>
                                            |
                               WorkHandle<T> observation
                                            |
                              optional readiness callback
```

[`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) possède les travailleurs et la capacité d’admission. Un `submit()` réussi retourne un [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) qui partage un état de travail avec ses copies. Le travail publie exactement un [`Completion<T>`](/docs/reference/standard/types/completion/) : réussite, échec ou annulation. Le résultat n’est consommable qu’une fois parmi toutes les copies du handle. Un travail refusé ne s’exécute pas.

Une [demande d’annulation](/docs/domains/concurrency/cancellation-deadlines/) n’est pas une terminaison de thread. Une fonction déjà en cours doit consulter son [`WorkContext`](/docs/reference/concurrency/types/workcontext/) ou son jeton et décider comment s’arrêter. De même, une échéance expirant pendant l’exécution demande l’annulation ; le retour final de la fonction reste déterminant.

## Comment lire les contrats

| Statut | Exemple dans ce domaine |
| --- | --- |
| Garanti par l’API publique examinée | Un travail accepté publie un achèvement terminal unique ; sa consommation est unique parmi les copies du handle ; la soumission peut être refusée faute de capacité. |
| Détail de l’implémentation actuelle | La ressource native utilise actuellement une file doublement terminée et donne priorité aux rappels de notification prêts lors du choix du travail. Ne dépendez pas de cet ordre. |
| Responsabilité de l’application | Conserver les captures empruntées jusqu’à la fin du travail ou du rappel ; synchroniser l’état mutable partagé entre travailleurs. |
| Non pris en charge | L’attente de coroutines, les groupes de tâches, les priorités, les canaux et l’interruption forcée sont absents de cette API publique. |
| Non spécifié | L’affectation des travailleurs, l’ordre d’exécution, l’équité et une latence de planification bornée ne sont pas promis. |
| Non vérifié ici | Le comportement à l’exécution au-delà de la configuration Linux x86-64 testée localement exige une qualification distincte. |

« Non spécifié » n’équivaut pas au comportement indéfini du C++. Une course de données ou une référence pendante dans le code applicatif peut produire un comportement indéfini ; un ordre non spécifié des travailleurs permet simplement plusieurs ordres valides.

## Parcours de lecture

- [Premiers pas](/docs/domains/concurrency/getting-started/) construit et observe une unité de travail.
- [Modèle d’exécution](/docs/domains/concurrency/execution-model/) explique l’admission, la planification, les transitions d’état et la progression.
- [Propriété et synchronisation](/docs/domains/concurrency/ownership-and-synchronization/) couvre les captures, les handles, la visibilité mémoire et la sûreté des threads.
- [Résultats et notifications](/docs/domains/concurrency/results-and-notifications/) distingue la fin du travail de celle du rappel.
- [Annulation et échéances](/docs/domains/concurrency/cancellation-deadlines/) décrit les courses et l’arrêt coopératif.
- [Capacité et arrêt](/docs/domains/concurrency/capacity-and-shutdown/) traite de la saturation, des refus et de la fin de toute activité de la ressource.
- [Correction et dépannage](/docs/domains/concurrency/correctness-and-troubleshooting/) traite des interblocages, courses et catégories d’échec.
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/) précise la limite de validation.
- [Référence API](/docs/domains/concurrency/api-reference/) indexe tous les types, membres et identités d’erreur publics.

## Ce que Concurrency ne fournit pas

L’API publique examinée ne comporte ni awaiter de coroutine, ni groupe de tâches, ni planificateur public, ni file de priorité, ni canal, ni verrou, ni variable de condition, ni future, ni API de tâche détachée. Utilisez les mécanismes ordinaires de synchronisation et de propriété du C++ quand ils conviennent. D’autres domaines Vix peuvent posséder leurs propres modèles d’opération ; leur emploi de résultats ou d’échéances de Standard ne signifie pas qu’ils s’exécutent sur les travailleurs de cette ressource.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

- [concurrency.hpp : en-tête public général](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency.hpp)

## Documentation associée

- [Premiers pas](/docs/domains/concurrency/getting-started/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
