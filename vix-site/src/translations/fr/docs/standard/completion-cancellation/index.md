# Achèvement et annulation

Certaines opérations ont trois issues finales : la réussite, l’échec ou l’annulation. [`Completion<T>`](/docs/reference/standard/types/completion/) enregistre l’une de ces issues. Il s’agit d’une valeur achevée, et non d’un futur ou d’un handle d’opération. [`CompletionStatus`](/docs/reference/standard/enums/completionstatus/) indique à l’appelant l’état présent. Un achèvement réussi possède une valeur `T`, un achèvement échoué possède une [`Error`](/docs/reference/standard/types/error/) et un achèvement annulé ne possède ni l’un ni l’autre. `Completion<void>` exprime la réussite sans valeur. Construire un achèvement à partir d’un [`Result<T>`](/docs/reference/standard/types/result/) permet de représenter la réussite ou l’échec, mais ne crée jamais une annulation.

**main.cpp**

```cpp
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::Completion<int> finished(7);
    if (finished.status() != vix::CompletionStatus::Success)
    {
        return 1;
    }
    return vix::print(finished.take()) ? 0 : 1;
}
```

```console
$ vix main.cpp
7
```

Vérifiez `status()` avant d’appeler `value()` ou `error()`. [`take()`](/docs/reference/standard/types/completion/#take) transfère une fois la valeur d’un achèvement réussi. Après ce transfert, l’état reste `Success`, mais la valeur est consommée. Un accès dans le mauvais état ou un second appel à `take()` termine le processus. Un achèvement ne peut pas être construit par défaut ; l’affectation de la classe est supprimée. La construction par copie dépend du type de la valeur. L’issue d’un achèvement est distincte du code de sortie d’un processus.

## Annulation coopérative

[`CancellationSource`](/docs/reference/standard/types/cancellationsource/) possède le pouvoir de demander l’annulation. Son [`token()`](/docs/reference/standard/types/cancellationsource/#token) fournit à une opération un [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) capable d’observer cette demande. Le premier appel à `request_cancel()` retourne `true` ; les suivants retournent `false`. La source et le jeton partagent un état : un jeton peut donc survivre à sa source. Une source après déplacement ne possède plus d’état partagé ; `token()` produit alors un jeton vide. Affectez toutefois une source valide avant d’appeler `request_cancel()` ou `is_cancel_requested()` sur la source déplacée. Détruire la source ne demande pas l’annulation. Un jeton construit par défaut ne possède pas d’état et ne signale aucune demande ; appeler `on_cancel` sur ce jeton retourne un enregistrement vide sans invoquer le rappel.

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Print.hpp>

int main()
{
    vix::CancellationSource source;
    auto token = source.token();
    int notifications = 0;
    auto registration = token.on_cancel([&notifications]
    {
        ++notifications;
    });
    const bool first = source.request_cancel();
    const bool second = source.request_cancel();
    return vix::print(first, second, token.is_cancel_requested(), notifications) ? 0 : 1;
}
```

```console
$ vix main.cpp
true false true 1
```

La demande enregistre une intention ; l’opération doit consulter le jeton ou enregistrer un rappel, puis décider comment s’arrêter sans compromettre son état. Elle ne termine pas un thread ou un processus, ne ferme pas automatiquement les ressources et ne prouve pas que le travail en cours est achevé. Si le travail s’achève avant de prendre connaissance de la demande, son fournisseur détermine l’issue finale selon le contrat de l’opération. Ne déduisez pas `Cancelled` du seul état du jeton.

## Durée de vie des rappels et concurrence

`token.on_cancel(callback)` retourne un [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) déplaçable mais non copiable. Le rappel s’exécute au plus une fois. Si le jeton est déjà annulé, l’enregistrement invoque le rappel immédiatement, dans le thread appelant, et retourne un enregistrement vide. Sinon, la première demande invoque les rappels enregistrés dans le thread qui la formule ; leur ordre n’est pas spécifié. Une exception qui s’échappe d’un rappel termine le processus.

Détruire ou réinitialiser un enregistrement empêche toute nouvelle invocation du rappel. En dehors d’un rappel d’annulation, `reset()` attend normalement la fin d’une invocation déjà en cours. Depuis n’importe quel rappel d’annulation, il n’attend pas, afin d’éviter des cycles d’attente entre rappels ; une invocation en cours peut encore utiliser les objets capturés. Gardez ces objets en vie jusqu’à la fin de l’invocation. Ne gardez pas un verrou nécessaire au rappel pendant l’attente dans `reset()`.

Les demandes et observations concurrentes sont coordonnées par l’état partagé. Des copies distinctes du jeton peuvent être utilisées dans différents threads. Les modifications concurrentes d’un *même* enregistrement ou objet source nécessitent néanmoins une synchronisation. L’enregistrement et le stockage des rappels peuvent allouer de la mémoire ; l’API ne promet pas l’absence d’allocations. Consultez les règles de durée de vie des opérations de chaque domaine avant de détruire des tampons ou des handles après une annulation.

## Code source

- [Completion.hpp : issues finales et accès à la valeur](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Completion.hpp)
- [Cancellation.hpp : état partagé de la demande et enregistrement des rappels](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Cancellation.hpp)

## Documentation associée

- [API `Completion<T>`](/docs/reference/standard/types/completion/)
- [API `Completion<void>`](/docs/reference/standard/types/completion-void/)
- [API `CancellationToken`](/docs/reference/standard/types/cancellationtoken/)
- [Résultats et erreurs](/docs/standard/results-errors/)
- [Domaine Concurrency](/docs/domains/concurrency/)
- [Domaine Network](/docs/domains/network/)
