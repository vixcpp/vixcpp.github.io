## Correction et dépannage {#correctness-and-troubleshooting}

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

### Erreurs opérationnelles {#correctness-and-troubleshooting--operational-errors}

Les erreurs de `vix::concurrency::errors` sont des valeurs [`ErrorIdentity`](/docs/reference/standard/types/erroridentity/) du domaine `vix.concurrency`, avec un code numérique. Elles représentent des erreurs à l’exécution, pas des identifiants de diagnostic du Toolchain ni des exceptions C++. Les échecs de création et d’admission apparaissent dans `Result`, ceux d’un travail accepté dans `Completion`, et ceux des notifications dans `wait()` ou `reset()` de l’enregistrement. La [référence des identités d’erreur](/docs/reference/concurrency/errors/) décrit chaque code et les corrections possibles.

Dans une compilation avec exceptions, une exception lancée par la fonction soumise devient [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/). L’exception d’un rappel de notification est signalée séparément comme [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/). Sans exceptions, les fonctions soumises ne doivent pas en lancer. Une terminaison de processus due à la violation d’un contrat ou à la politique d’allocation ne constitue pas un `Result` récupérable.

### Une fonction en échec après une attente réussie {#correctness-and-troubleshooting--a-failed-callable-after-a-successful-wait}

Dans une compilation avec exceptions, une exception interceptable quittant une fonction acceptée devient un [`Completion<int>`](/docs/reference/standard/types/completion/) en échec avec [`worker_exception`](/docs/reference/concurrency/errors/worker_exception/). Le résultat distinct de [`wait()`](/docs/reference/concurrency/types/workhandle/#wait) réussit car la publication terminale a été observée. Ce programme complet a été compilé et exécuté sous Linux x86-64 avec Vix 3.0.2, avec le code de sortie zéro. Il exige les exceptions C++ ; il ne représente pas une compilation sans exceptions.

**main.cpp**

```cpp
#include <stdexcept>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]() -> int
    {
        throw std::runtime_error("example failure");
    });
    if (!submitted)
    {
        return 2;
    }
    auto observed = submitted.value().wait();
    auto taken = submitted.value().take_completion();
    auto stopped = resource.shutdown();
    if (!observed || !taken || !stopped)
    {
        return 3;
    }
    bool failed = taken.value().status() == vix::CompletionStatus::Failure &&
                  taken.value().error().identity() == vix::concurrency::errors::worker_exception;
    return vix::print("wait succeeded:", static_cast<bool>(observed), "worker exception:", failed) ? 0 : 4;
}
```

```console
$ vix main.cpp
wait succeeded: true worker exception: true
```

<a id="correctness-and-troubleshooting--source-code"></a><a id="correctness-and-troubleshooting--related-documentation"></a>
