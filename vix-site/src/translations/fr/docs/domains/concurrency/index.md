# Concurrency

Concurrency exécute des fonctions C++ sur une ressource native à propriété explicite et à capacité bornée. Utilisez ce domaine lorsque des calculs indépendants ou des opérations bloquantes doivent progresser sur des travailleurs pendant que l'appelant poursuit son activité. Il appartient au SDK Vix 3.0.2 publié, utilise les [résultats](/docs/standard/results/) et [achèvements](/docs/standard/completion/) du Standard, et n'impose aucun runtime global.

Créez une [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/), soumettez un travail, conservez son [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) puis examinez l'issue terminale. La ressource contrôle l'admission et les travailleurs ; l'application contrôle la durée de vie des captures, la synchronisation, la demande et l'arrêt. Une fonction bloquante occupe un travailleur. Une soumission ne garantit ni exécution parallèle ni réussite.

```text
caller -- submit() --> bounded admission -- accepted --> worker
                         |                         |       |
                         +-- rejected Result        |    callable
                                                   |       |
WorkHandle<T> <-- shared observation --------------+-- Completion<T>
       |
       +-- optional readiness notification on a resource worker
```

<a id="the-programming-problem"></a><a id="the-model-in-brief"></a>
## Concepts publics

L'espace de noms est `vix::concurrency`. Incluez `<vix/concurrency.hpp>` ou `<vix/concurrency/ExecutionResource.hpp>`.

| Interface | Responsabilité |
| --- | --- |
| [`ExecutionResource`](/docs/reference/concurrency/types/executionresource/) | Possède les travailleurs, l'admission bornée et l'arrêt. |
| [`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) | Choisit les travailleurs et la capacité d'attente. |
| [`WorkHandle<T>`](/docs/reference/concurrency/types/workhandle/) | Observe, annule et consomme un travail accepté. |
| [`WorkContext`](/docs/reference/concurrency/types/workcontext/) | Permet à une fonction en cours d'observer l'annulation coopérative. |
| [`WorkOptions`](/docs/reference/concurrency/types/workoptions/) | Ajoute une échéance absolue facultative. |
| [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) | Signale une observation atomique « déjà prêt » ou conserve un enregistrement. |
| [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) | Contrôle la durée de vie du rappel et observe son résultat distinct. |

<a id="how-to-read-the-contracts"></a><a id="read-this-in-order"></a>
## Comprendre le modèle

- [Premiers pas](/docs/domains/concurrency/#getting-started) exécute une fonction et présente un projet natif.
- [Modèle d'exécution](/docs/domains/concurrency/#execution-model) distingue admission, invocation et publication.
- [Travail et résultats](/docs/domains/concurrency/#work-and-results) explique les fonctions et les valeurs à consommation unique.
- [Capacité et arrêt](/docs/domains/concurrency/#capacity-and-shutdown) couvre la saturation et la quiescence.
- [Annulation et échéances](/docs/domains/concurrency/#cancellation-deadlines) distingue le travail en attente de celui en cours.
- [Notifications](/docs/domains/concurrency/#notifications) explique les rappels et leur propre frontière de durée de vie.
- [Propriété et synchronisation](/docs/domains/concurrency/#ownership-and-synchronization) traite des captures et de la sûreté des threads.
- [Mémoire et ressources](/docs/domains/concurrency/#memory-and-resources) aide à dimensionner la capacité et les travaux bloquants.
- [Garanties et limites](/docs/domains/concurrency/#guarantees-and-limitations) aide à décider d'une adoption.
- [Dépannage](/docs/domains/concurrency/#correctness-and-troubleshooting), [plateformes](/docs/domains/concurrency/#platform-support) et [référence API](/docs/reference/concurrency/) apportent des réponses ciblées.

<a id="what-concurrency-does-not-supply"></a>
Concurrency dépend du Standard, et non de Files, Process ou Network. Une fonction peut utiliser un autre domaine en respectant ses contrats. [Network](/docs/domains/network/) possède son propre modèle de progression ; placer un appel bloquant sur un travailleur ne le rend pas non bloquant.

<a id="source-code"></a><a id="related-documentation"></a>
