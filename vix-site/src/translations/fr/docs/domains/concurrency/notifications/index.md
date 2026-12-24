## Notifications de disponibilité {#notifications}

Un handle peut indiquer un travail terminé alors que l'application doit encore réagir à sa fin. [`WorkHandle<T>::on_ready()`](/docs/reference/concurrency/types/workhandle/#on-ready) vérifie atomiquement la disponibilité puis, si le travail n'est pas terminé, réserve son unique emplacement de notification. Il évite la fenêtre entre un appel séparé à `ready()` et une inscription ultérieure : le travail pourrait se terminer entre les deux.

### Les deux issues de l'inscription {#notifications--the-two-outcomes-of-registration}

| Résultat de `on_ready()` | Action |
| --- | --- |
| `Result` en échec | Examiner l'identité, par exemple [`notification_already_registered`](/docs/reference/concurrency/errors/notification_already_registered/) ou [`notification_capacity_exhausted`](/docs/reference/concurrency/errors/notification_capacity_exhausted/). Aucun nouvel enregistrement n'est possédé. |
| [`ReadySubscription::already_ready()`](/docs/reference/concurrency/types/readysubscription/#already-ready) vaut true | Le travail était terminal lors de la vérification atomique. Le rappel ne sera pas exécuté. Observer ou consommer directement l'achèvement. |
| `already_ready()` vaut false | Appeler [`take_registration()`](/docs/reference/concurrency/types/readysubscription/#take-registration) une fois et conserver le [`NotificationRegistration`](/docs/reference/concurrency/types/notificationregistration/) retourné jusqu'à la quiescence du rappel. |

Le rappel s'exécute au plus une fois, sur un travailleur de la ressource après publication de l'achèvement du travail. Il ne s'exécute pas directement lors de l'inscription et peut utiliser un autre travailleur que la fonction. Un résultat false de `already_ready()` signifie que le rappel a été inscrit ; le travail peut devenir prêt immédiatement ensuite. L'emplacement unique ne peut pas être réutilisé, même après désactivation. Détruire un abonnement qui possède encore son enregistrement le désactive. Le nombre d'obligations de notification est borné par la capacité de travail de la ressource.

### Résultat et durée de vie du rappel {#notifications--callback-result-and-lifetime}

Un rappel ne reçoit aucun argument et retourne `void` ou [`Result<void>`](/docs/reference/standard/types/result/). Une erreur retournée ou une exception interceptable est enregistrée sur l'enregistrement ; elle ne modifie jamais l'achèvement du travail déjà publié. Une exception devient [`notification_exception`](/docs/reference/concurrency/errors/notification_exception/) si les exceptions sont activées. Les rappels d'annulation du Standard obéissent à d'autres règles : ils s'exécutent synchroniquement sur le thread demandant l'annulation et une exception qui en sort suit la politique fatale du Standard.

[`NotificationRegistration::deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) empêche si possible un rappel non démarré et retourne sans attendre ; un rappel déjà en cours peut continuer. [`wait()`](/docs/reference/concurrency/types/notificationregistration/#wait) attend l'exécution ou la désactivation et rapporte l'erreur du rappel sans le désactiver. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset) désactive, attend la quiescence du rappel et du destructeur de ses captures, puis libère l'enregistrement. La destruction externe effectue une désactivation quiescente, mais ne peut retourner l'erreur du rappel. Conservez les captures empruntées jusqu'à la fin de wait, reset ou de la destruction, pas seulement jusqu'à ce que le handle indique « prêt ».

Un rappel peut appeler `deactivate()` sur son propre enregistrement. Un appel à `reset()` depuis ce rappel ne peut s'attendre lui-même et retourne [`would_deadlock`](/docs/reference/concurrency/errors/would_deadlock/), en conservant l'enregistrement pour un propriétaire externe. Déplacer ou détruire l'enregistrement pendant qu'une méthode accède à ce même objet C++ exige une exclusion externe. Ses méthodes d'état peuvent se chevaucher sur un objet vivant. Ne laissez pas un travailleur détruire un autre enregistrement vivant si cela devait attendre un rappel distinct : ce contexte interdit peut terminer le processus.

L'[exemple complet de la route historique](/docs/domains/concurrency/#results-and-notifications) traite les deux branches de disponibilité. Les [exemples pratiques](/docs/domains/concurrency/#practical-examples) montrent un rappel exécuté et une erreur de rappel avec leurs sorties observées.

### Désactiver avant la publication {#notifications--deactivate-before-publication}

Ce programme complet maintient le seul travailleur dans sa fonction, inscrit un rappel puis appelle [`deactivate()`](/docs/reference/concurrency/types/notificationregistration/#deactivate) avant de libérer le travailleur. [`reset()`](/docs/reference/concurrency/types/notificationregistration/#reset) attend la quiescence du rappel avant la fin de vie de l'indicateur atomique capturé. La sortie observée vaut false parce que le rappel n'a jamais démarré. Les latchs établissent cet ordre sans délai arbitraire. Un rappel déjà en cours au moment de la désactivation pourrait encore terminer. Le programme s'est terminé avec le code zéro sous Linux x86-64 avec Vix 3.0.2.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::latch started(1);
    std::latch release(1);
    std::atomic<bool> called{false};
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    auto observed = handle.on_ready([&]
    {
        called.store(true);
    });
    if (!observed)
    {
        release.count_down();
        return 3;
    }
    auto subscription = observed.take();
    if (subscription.already_ready())
    {
        release.count_down();
        return 4;
    }
    auto acquired = subscription.take_registration();
    if (!acquired)
    {
        release.count_down();
        return 5;
    }
    auto registration = acquired.take();
    registration.deactivate();
    release.count_down();
    auto quiesced = registration.reset();
    auto completion = handle.take_completion();
    auto stopped = resource.shutdown();
    if (!quiesced || !completion || !stopped)
    {
        return 6;
    }
    return vix::print("callback called:", called.load()) ? 0 : 7;
}
```

```console
$ vix main.cpp
callback called: false
```
