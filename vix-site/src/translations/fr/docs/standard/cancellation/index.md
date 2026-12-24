# Annulation

Arrêter une opération sans danger exige souvent sa coopération. [`CancellationSource`](/docs/reference/standard/types/cancellationsource/) détient l’autorité de demander l’annulation ; [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/) permet au travail d’observer la demande ; [`CancellationRegistration`](/docs/reference/standard/types/cancellationregistration/) contrôle la durée de vie d’un rappel.

Une demande exprime une intention. Elle ne prouve pas qu’un thread s’est arrêté, qu’une ressource a été libérée ou qu’un [`Completion`](/docs/standard/completion/) Cancelled a été publié. Le fournisseur de l’opération définit comment et quand il s’arrête et quelle issue terminale gagne lorsque le travail s’achève au même moment.

## Partager l’état d’une demande

**main.cpp**

```cpp
#include <vix/Cancellation.hpp>
#include <vix/Completion.hpp>
#include <vix/Print.hpp>

vix::Completion<int> count_until_cancelled(vix::CancellationToken token)
{
    int completed = 0;
    for (int step = 0; step < 10; ++step)
    {
        if (token.is_cancel_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        ++completed;
    }
    return completed;
}

int main()
{
    vix::CancellationSource source;
    auto token = source.token();
    auto completed = count_until_cancelled(token);
    if (completed.status() != vix::CompletionStatus::Success ||
        !vix::print("Success", completed.take()))
    {
        return 1;
    }

    const bool requested = source.request_cancel();
    auto cancelled = count_until_cancelled(token);
    if (!requested || cancelled.status() != vix::CompletionStatus::Cancelled)
    {
        return 2;
    }
    return vix::print("Cancelled") ? 0 : 1;
}
```

```console
$ vix main.cpp
Success 10
Cancelled
```

Le fournisseur de cet exemple choisit volontairement Cancelled s’il observe la demande avant une étape. Un autre fournisseur peut définir une autre règle en cas de concurrence. Consulter périodiquement le jeton permet au travail de libérer ses propres ressources avant de publier une issue terminale.

## Durée de vie et usage concurrent

Une nouvelle source possède un nouvel état partagé. Les copies de la source partagent l’autorité de demander l’annulation ; les jetons partagent son observation. Le premier `request_cancel()` retourne `true` et invoque les rappels ; les suivants retournent `false`. Un résultat `false` ne prouve pas que les rappels démarrés par un autre thread sont terminés. Un jeton par défaut n’a pas d’état et ne signale jamais de demande. Détruire une source ne demande pas l’annulation ; un jeton peut lui survivre.

Après déplacement d’une source, `token()` sur l’objet déplacé retourne un jeton vide. Réaffectez cet objet avant d’appeler `request_cancel()` ou `is_cancel_requested()` sur lui. Des copies indépendantes d’un jeton peuvent être lues depuis plusieurs threads ; la demande et son observation concurrentes sont coordonnées. Ne réaffectez ni ne déplacez le *même* objet source ou jeton depuis plusieurs threads sans synchronisation.

Les rappels peuvent réduire le délai de réaction, mais leur destruction et leurs captures exigent plus d’attention. Lisez [rappels et durée de vie](/docs/standard/cancellation/#callbacks) avant de les utiliser. L’état et les enregistrements peuvent allouer ; `request_cancel()` peut bloquer pendant l’exécution des rappels. Les références de la [source](/docs/reference/standard/types/cancellationsource/) et du [jeton](/docs/reference/standard/types/cancellationtoken/) donnent les membres exacts.
