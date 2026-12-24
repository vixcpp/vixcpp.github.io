## Rappels d’annulation et durée de vie {#callbacks}

[`CancellationToken::on_cancel()`](/docs/reference/standard/types/cancellationtoken/#on-cancel) enregistre une `std::function<void()>` non vide et retourne une [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) déplaçable mais non copiable. Conservez l’enregistrement tant que la notification est nécessaire. Un jeton par défaut retourne un enregistrement vide sans invoquer le rappel.

Si l’annulation a déjà été demandée, `on_cancel()` invoque le rappel de manière synchrone sur le thread d’enregistrement avant de retourner un enregistrement vide. Sinon, la première demande réussie invoque les rappels sélectionnés de manière synchrone sur le thread demandeur. Chaque rappel s’exécute au plus une fois ; leur ordre n’est pas spécifié. Une exception qui s’échappe d’un rappel termine le programme. L’enregistrement et le stockage des rappels peuvent allouer.

### Destruction et invocation concurrente {#callbacks--teardown-and-concurrent-invocation}

`reset()` ou la destruction empêche une nouvelle invocation. Hors d’un rappel d’annulation, la destruction attend normalement la fin d’un rappel déjà en cours. Depuis *n’importe quel* rappel d’annulation, `reset()` n’attend pas, afin d’éviter les blocages du rappel sur lui-même et les cycles d’attente. Une invocation déjà lancée peut continuer après ce retour et conserve ses captures jusqu’à sa fin.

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
