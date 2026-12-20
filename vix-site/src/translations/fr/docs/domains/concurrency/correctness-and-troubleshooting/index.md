# Correction et dépannage

La concurrence concerne des opérations qui peuvent se chevaucher ; l’exécution parallèle n’est possible que si les travailleurs et le matériel le permettent. Une soumission asynchrone signifie que `submit()` n’attend pas la fin du corps de la fonction. Elle ne rend pas tous les appels non bloquants : la soumission alloue et verrouille, l’annulation peut exécuter des rappels et l’arrêt attend la fin des threads. Une tâche est une fonction soumise, pas un thread qui lui est réservé.

| Symptôme | Contrat à vérifier | Action |
| --- | --- | --- |
| La soumission retourne [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) | Toutes les places admises peuvent être occupées, y compris par des entrées en cours de retrait. | Limitez les producteurs ou réessayez selon une politique applicative ; évitez une boucle active sans tenir compte de la progression. |
| `wait()` retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) | Un travailleur de la ressource ou un rappel d’annulation a tenté d’attendre un travail inachevé. | Rendez la main à la boucle de travail ; coordonnez-vous par des notifications terminales ou un propriétaire externe. |
| `ready()` est vrai, mais un rappel ne s’est pas exécuté | La publication du travail et la fin des notifications sont deux étapes distinctes. | Attendez l’enregistrement, ou réinitialisez-le, avant de libérer les captures du rappel. |
| L’arrêt semble bloqué | Le travail en cours et les rappels d’annulation synchrones doivent se terminer. | Veillez à ce que les fonctions observent l’annulation et ne bloquent pas indéfiniment ; un propriétaire externe doit coordonner l’arrêt. |
| Le résultat varie d’une exécution à l’autre | La planification des travailleurs et les courses avec l’annulation influent sur l’ordre. | Synchronisez les données partagées et ne dépendez pas d’un ordre d’affichage ou d’exécution. |
| Aucun diagnostic n’apparaît malgré une corruption | Les courses de données C++ et les références pendantes ne produisent pas nécessairement d’erreur Vix. | Vérifiez la durée de vie des captures et utilisez la synchronisation C++ ; employez des assainisseurs adaptés pendant le développement. |

Une *course de données* est un accès concurrent conflictuel et non synchronisé à une mémoire partagée ; en C++, elle provoque un comportement indéfini. Une *condition de concurrence* est un résultat logique dépendant de l’ordre des événements, même dans un programme sans course de données. Un interblocage empêche la progression par un cycle de dépendances ; une famine peut laisser certains travaux en attente indéfiniment pendant que d’autres progressent. Vix empêche l’attente directe d’un travail inachevé par un travailleur, sans analyser toutes les dépendances applicatives, les verrous ou les entrées et sorties externes. Il ne détecte pas tous les réveils perdus, usages après libération, boucles sans progression ou inversions de priorité.

Par exemple, deux fonctions acceptées peuvent afficher dans n’importe quel ordre. Un transcript montrant un ordre donné constitue une observation, pas une promesse. Utilisez un verrou de synchronisation ou un autre mécanisme déterministe si l’ordre est nécessaire. Répéter un programme avec succès ne démontre pas la sûreté de tous les entrelacements. L’absence de signalement par ThreadSanitizer constitue un indice utile, pas une preuve de correction.

## Erreurs opérationnelles

Les erreurs de `vix::concurrency::errors` sont des valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec un code numérique. Elles représentent des erreurs à l’exécution, pas des identifiants de diagnostic du Toolchain ni des exceptions C++. Les échecs de création et d’admission apparaissent dans `Result`, ceux d’un travail accepté dans `Completion`, et ceux des notifications dans `wait()` ou `reset()` de l’enregistrement. La [référence des identités d’erreur](/docs/reference/concurrency/errors/) décrit chaque code et les corrections possibles.

Dans une compilation avec exceptions, une exception lancée par la fonction soumise devient [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/). L’exception d’un rappel de notification est signalée séparément comme [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/). Sans exceptions, les fonctions soumises ne doivent pas en lancer. Une terminaison de processus due à la violation d’un contrat ou à la politique d’allocation ne constitue pas un `Result` récupérable.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
