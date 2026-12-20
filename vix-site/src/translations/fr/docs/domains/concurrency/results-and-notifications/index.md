# Résultats et notifications

Une soumission a deux issues. Un `Result<WorkHandle<T>>` en échec signifie qu’aucun travail n’a été admis. Une soumission réussie fournit un handle, pas un calcul réussi. Le travail accepté publie ensuite un [`Completion<T>`](/docs/reference/standard/types/completion/) terminal qui contient une réussite, un échec ou une annulation. Une fonction peut retourner `T`, `void`, `Result<T>` ou `Completion<T>` ; la ressource normalise ces formes. Si elle accepte à la fois `WorkContext&` et aucun argument, la forme avec contexte est choisie. Les retours par référence, `Error` comme donnée de réussite et les charges utiles imbriquant des résultats ou des achèvements sont refusés à la compilation. Les charges utiles non `void` et les fonctions doivent pouvoir être déplacées sans lancer d’exception ; les fonctions doivent pouvoir être détruites sans lancer d’exception.

[`wait()`](/docs/reference/concurrency/types/workhandle/#wait) signale seulement que la publication a eu lieu ; il ne transforme pas un achèvement en échec en résultat d’attente en échec. [`try_take_completion()`](/docs/reference/concurrency/types/workhandle/#try-take-completion) retourne un optional vide si le travail n’est pas terminé. [`take_completion()`](/docs/reference/concurrency/types/workhandle/#take-completion) attend et consomme le résultat une seule fois parmi toutes les copies du handle. Un handle par défaut ou déplacé ne peut ni attendre ni consommer.

## Notification de disponibilité

`on_ready(callback)` vérifie atomiquement l’état terminal ou réserve l’unique emplacement de rappel du travail. Si le travail est déjà prêt, la [`ReadySubscription`](/docs/reference/concurrency/types/readysubscription/) retournée indique `already_ready() == true` et le rappel n’est pas appelé. Sinon, extrayez la [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) propriétaire avant la destruction de la souscription. Le rappel s’exécute au plus une fois sur un travailleur de la ressource après l’état terminal du travail ; il n’est jamais appelé directement pendant l’enregistrement. Même désactivé, l’emplacement n’est pas réutilisable. Un travail peut être prêt alors que son rappel est encore dans la file ou en cours.

Le rappel ne reçoit aucun argument et retourne `void` ou `Result<void>`. Son échec ou une exception interceptable sont signalés par `wait()` ou `reset()` de l’enregistrement, pas par l’achèvement immuable du travail. La capacité d’enregistrement est limitée séparément par la capacité de travail de la ressource. Ne bloquez pas un travailleur en attendant une notification inachevée sur la même ressource.

## Cycle de vie de l’enregistrement

```text
work unfinished -> callback slot claimed -> queued after work publication -> running -> done
                                       └─> deactivated ---------------------> quiescent
work already terminal -> already_ready; no callback registration
```

L’emplacement ne peut être réservé qu’une fois. `deactivate()` peut empêcher le démarrage d’un rappel en file ; s’il s’exécute déjà, il continue. `wait()` observe son résultat sans le désactiver. `reset()` le désactive, attend la fin du rappel et la destruction des captures, puis libère l’enregistrement. Une destruction externe attend également la fin de toute activité, sans pouvoir signaler l’échec du rappel. Appeler `reset()` depuis son propre rappel retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/) et laisse l’enregistrement pour une libération ultérieure ; la désactivation depuis le rappel ne bloque pas. L’affectation par déplacement libère d’abord tout enregistrement déjà possédé par la destination. Ne l’effectuez pas depuis un contexte où cette libération devrait attendre le travailleur actuel.

Un rappel peut s’exécuter sur un autre travailleur que le corps du travail. Il doit appliquer la synchronisation C++ habituelle à l’état partagé. Ses échecs ne peuvent pas modifier l’achèvement déjà publié du travail. Un rappel accepté peut encore être exécuté pendant l’arrêt ; celui-ci attend la fin de toutes les notifications.

Le programme complet suivant traite les deux issues de la course de disponibilité. Le drapeau atomique du rappel est illustratif ; la valeur affichée est le résultat du travail.

**main.cpp**

```cpp
#include <atomic>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::atomic<bool> notified{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([]
    {
        return 7;
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    auto observed = handle.on_ready([&]
    {
        notified.store(true);
    });
    if (!observed)
    {
        return 3;
    }
    auto subscription = observed.take();
    if (!subscription.already_ready())
    {
        auto acquired = subscription.take_registration();
        if (!acquired)
        {
            return 4;
        }
        auto registration = acquired.take();
        if (!registration.wait())
        {
            return 5;
        }
    }
    auto completed = handle.take_completion();
    if (!completed || !resource.shutdown())
    {
        return 6;
    }
    return vix::print(completed.value().take()) ? 0 : 7;
}
```

```console
$ vix main.cpp
7
```

Le travail peut déjà être terminé avant l’enregistrement. Dans ce cas, le rappel est correctement ignoré et `notified` reste faux. Si l’enregistrement est accepté, `wait()` établit la fin du rappel avant la destruction du drapeau local. La compilation initiale peut ajouter des lignes de progression au transcript.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
