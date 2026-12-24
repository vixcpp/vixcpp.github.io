## Rappels d’annulation et durée de vie {#callbacks}

[`CancellationToken::on_cancel()`](/docs/reference/standard/types/cancellationtoken/#on-cancel) enregistre une `std::function<void()>` non vide et retourne une [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) déplaçable mais non copiable. Conservez l’enregistrement tant que la notification est nécessaire. Un jeton par défaut retourne un enregistrement vide sans invoquer le rappel.

Les rappels servent notamment lorsque le sondage du jeton ne suffit pas à réveiller un composant bloqué. Un rappel devrait signaler un état possédé par l’application ou le fournisseur, puis retourner rapidement. Il ne peut pas supposer qu’il s’exécute sur un thread réservé à l’annulation, que le travail s’est arrêté, ou qu’il peut déjà détruire les ressources utilisées par ce travail.

Si l’annulation a déjà été demandée, `on_cancel()` invoque le rappel de manière synchrone sur le thread d’enregistrement avant de retourner un enregistrement vide. Sinon, la première demande réussie invoque les rappels sélectionnés de manière synchrone sur le thread demandeur. Chaque rappel s’exécute au plus une fois ; leur ordre n’est pas spécifié. Une exception qui s’échappe d’un rappel termine le programme. L’enregistrement et le stockage des rappels peuvent allouer.

| Moment de l’enregistrement | Thread qui invoque le rappel | Valeur retournée par `on_cancel()` |
| --- | --- | --- |
| Avant la première demande | Le thread qui remporte `request_cancel()`, si le rappel reste enregistré | Un enregistrement actif contrôlant sa durée de vie. |
| Après la demande | Le thread qui appelle `on_cancel()`, avant son retour | Un enregistrement vide. |
| Sur un jeton vide | Aucun rappel n’est invoqué | Un enregistrement vide. |

Un rappel peut s’exécuter avant le retour de `on_cancel()`. Évitez un code qui suppose que l’enregistrement retourné existe déjà lorsque le rappel démarre. Un appel concurrent à `request_cancel()` qui retourne `false` n’attend pas la fin des rappels lancés par la première demande. Ce booléen n’est pas une barrière d’achèvement.

### Enregistrement tardif {#callbacks--late-registration}

Le programme suivant enregistre le rappel **après** la demande. Le rappel s’exécute donc dans `on_cancel()` ; aucune deuxième demande n’est nécessaire.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    const bool requested = source.request_cancel();
    int notifications = 0;

    auto registration = source.token().on_cancel([&notifications]
    {
        ++notifications;
    });

    (void)registration;
    return vix::print(requested, notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true 1
```

La capture locale par référence est sûre ici, car l’invocation s’achève avant le retour de `on_cancel()`. Si un enregistrement précède une demande effectuée sur un autre thread, gardez les objets capturés vivants jusqu’à la fin effective du rappel.

### Destruction et invocation concurrente {#callbacks--teardown-and-concurrent-invocation}

`reset()` ou la destruction empêche une nouvelle invocation. Hors d’un rappel d’annulation, la destruction attend normalement la fin d’un rappel déjà en cours. Depuis *n’importe quel* rappel d’annulation, `reset()` n’attend pas, afin d’éviter les blocages du rappel sur lui-même et les cycles d’attente. Une invocation déjà lancée peut continuer après ce retour et conserve ses captures jusqu’à sa fin.

```text
registration alive -> callback eligible
reset before invocation -> callback cannot start
reset outside callbacks while running -> wait for finish
reset from a cancellation callback while running -> return without waiting
```

Cette dernière exception concerne un rappel qui se désenregistre ou désenregistre un autre rappel. Si le rappel désenregistré s’exécute en parallèle, il peut encore accéder à ses captures après le retour de `reset()`. Assurez leur propriété ou leur synchronisation jusqu’à la fin de toutes ces invocations. La destruction d’une source ne déclenche aucun rappel ; la destruction de l’enregistrement retire son intérêt pour les demandes futures.

Ne détenez pas un verrou nécessaire au rappel lorsque vous appelez `request_cancel()`, `on_cancel()` après une demande existante, ou `reset()` hors de l’exécution d’un rappel. Ces appels peuvent exécuter ou attendre du code utilisateur. Ne déplacez ni ne réinitialisez le *même* enregistrement en concurrence sans votre propre synchronisation. Son déplacement transfère la responsabilité de sa destruction ; l’affectation par déplacement désenregistre d’abord l’ancien rappel de la destination.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    int notifications = 0;
    auto registration = source.token().on_cancel([&notifications]
    {
        ++notifications;
    });

    const bool first = source.request_cancel();
    registration.reset();
    const bool second = source.request_cancel();
    return vix::print(first, second, notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true false 1
```

La capture reste valide car cette portée garde `notifications` vivant jusqu’à la fin du rappel et de l’enregistrement. Dans du code concurrent, une capture par référence exige une règle de durée de vie plus forte. Lorsque `reset()` est appelé dans un autre rappel, il n’attend pas une invocation concurrente ; conservez les objets capturés jusqu’à la fin effective de cette invocation. Préférez des captures possédées ou un propriétaire synchronisé séparément si cette preuve est difficile.

Un rappel signale uniquement qu’une demande a été observée. Il ne prouve pas que l’opération sous-jacente est terminée. Voir l’[annulation coopérative](/docs/standard/cancellation/) et les [issues terminales](/docs/standard/completion/).

### Conception et frontières des échecs {#callbacks--failure-boundaries}

Passer une `std::function<void()>` vide à `on_cancel()` viole le contrat et termine le processus. Cette situation diffère d’un jeton construit par défaut, qui est un observateur vide valide. Une exception ne doit pas s’échapper d’un rappel : son invocation interne est `noexcept` et provoque alors la terminaison. Traitez les échecs prévisibles dans le rappel ou transmettez-les par un état possédé par l’application ; l’annulation ne possède pas de charge Error.

Limitez le travail dans les rappels. `request_cancel()` peut exécuter tous les rappels retenus et attendre chacun ; `on_cancel()` après une demande peut en exécuter un immédiatement ; `reset()` peut attendre une invocation en cours. Un verrou détenu pendant l’un de ces appels peut provoquer un interblocage si un rappel en a besoin. L’API ne garantit aucun ordre des rappels et ne fournit pas d’exécuteur. La [référence de l’enregistrement](/docs/reference/standard/types/cancellationregistration/#reset) décrit précisément sa destruction.
