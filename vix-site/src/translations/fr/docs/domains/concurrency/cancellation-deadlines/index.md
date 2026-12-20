# Annulation et échéances

La méthode [`request_cancel()`](/docs/reference/concurrency/types/workhandle/#request-cancel) d’un handle enregistre une demande coopérative. Son booléen de retour indique si cet appel a enregistré une nouvelle demande, pas si la fonction s’est arrêtée. Un travail en attente peut atteindre l’état terminal `Cancelled` sans être appelé. Une fonction en cours reçoit la demande par [`WorkContext::stop_requested()`](/docs/reference/concurrency/types/workcontext/#stop-requested) ou son [`CancellationToken`](/docs/reference/standard/types/cancellationtoken/). Elle décide de retourner, d’effectuer un nettoyage ou de continuer. Sa valeur ou son résultat final fait autorité. Les demandes répétées ou tardives retournent faux. Une demande peut bloquer pendant l’exécution de rappels d’annulation synchrones. Ces rappels s’exécutent sur le thread qui transmet l’annulation, qui peut être un thread applicatif ou l’observateur d’échéances de la ressource. Une exception sortant d’un rappel d’annulation de Standard suit la politique fatale de Standard ; elle n’est pas transformée en échec du travail.

| Moment de la demande ou de l’expiration | Corps du travail | Résultat observable |
| --- | --- | --- |
| Avant admission, échéance atteinte | Ni admis ni appelé | Échec de soumission `Result` avec [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/). |
| En attente, l’annulation l’emporte | Non appelé | Achèvement terminal `Cancelled`. |
| En attente, l’échéance l’emporte | Non appelé | Échec terminal avec [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/). |
| En cours | Continue jusqu’à sa coopération ou son retour | La valeur, le `Result` ou le `Completion` final de la fonction fait autorité. |
| Après publication terminale | Déjà terminé | Une demande tardive ne remplace pas le résultat. |

L’annulation et l’expiration peuvent entrer en concurrence entre elles et avec le début du travail. La ressource synchronise sa transition d’état pour publier un seul résultat terminal, mais l’application doit accepter celui des événements autorisés qui l’emporte. Une opération annulée peut déjà avoir produit des effets.

Le programme suivant occupe l’unique travailleur avec un verrou de synchronisation, annule un deuxième travail accepté pendant qu’il attend, puis libère le travailleur. Le verrou établit l’ordre ; aucune hypothèse de temporisation n’est nécessaire.

**main.cpp**

```cpp
#include <atomic>
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    using vix::concurrency::ExecutionResource;
    std::latch started(1);
    std::latch release(1);
    std::atomic<int> calls{0};
    auto created = ExecutionResource::create({1, 1});
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto first = resource.submit([&]
    {
        started.count_down();
        release.wait();
    });
    if (!first)
    {
        return 2;
    }
    started.wait();
    auto pending = resource.submit([&]
    {
        calls.fetch_add(1);
    });
    if (!pending)
    {
        release.count_down();
        return 3;
    }
    bool requested = pending.value().request_cancel();
    release.count_down();
    auto outcome = pending.value().take_completion();
    auto first_outcome = first.value().take_completion();
    if (!outcome || !first_outcome || !resource.shutdown())
    {
        return 4;
    }
    bool cancelled = outcome.value().status() == vix::CompletionStatus::Cancelled;
    return vix::print(requested, calls.load(), cancelled) ? 0 : 5;
}
```

```console
$ vix main.cpp
true 0 true
```

Les trois valeurs indiquent que cet appel a enregistré l’annulation, que la fonction en attente n’a jamais été appelée et que son achèvement a été annulé. La compilation initiale peut afficher sa progression. En cas de course avec le début du travail, une fonction déjà en cours pourrait encore s’exécuter et retourner un autre statut.

## Observation de la demande par une fonction en cours

Une fonction en cours peut examiner le contexte et choisir son résultat terminal. Cet exemple utilise des verrous de synchronisation pour garantir l’enregistrement de la demande avant sa vérification par la fonction. Ce verrou relève de la synchronisation C++ ordinaire ; l’annulation ne débloque pas elle-même `release.wait()`.

**main.cpp**

```cpp
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    std::latch started(1);
    std::latch release(1);
    auto created = vix::concurrency::ExecutionResource::create();
    if (!created)
    {
        return 1;
    }
    auto resource = created.take();
    auto submitted = resource.submit([&](vix::concurrency::WorkContext &context)
    {
        started.count_down();
        release.wait();
        if (context.stop_requested())
        {
            return vix::Completion<int>::cancelled();
        }
        return vix::Completion<int>(42);
    });
    if (!submitted)
    {
        return 2;
    }
    auto handle = submitted.take();
    started.wait();
    bool requested = handle.request_cancel();
    release.count_down();
    auto outcome = handle.take_completion();
    if (!outcome || !resource.shutdown())
    {
        return 3;
    }
    bool cancelled = outcome.value().status() == vix::CompletionStatus::Cancelled;
    return vix::print(requested, cancelled) ? 0 : 4;
}
```

```console
$ vix main.cpp
true true
```

La première valeur signale une nouvelle demande enregistrée. La seconde signale l’achèvement `Cancelled` retourné explicitement par la fonction. Si elle retournait plutôt `42`, l’achèvement serait une réussite malgré la demande. La compilation initiale peut afficher des lignes de progression.

## Échéances absolues

[`WorkOptions::deadline`](/docs/reference/concurrency/types/workoptions/#deadline) contient une [`Deadline`](/docs/reference/standard/types/deadline/) facultative fondée sur l’horloge monotone. En l’absence d’échéance, aucune limite de temps ne s’applique. Une soumission avec une échéance déjà atteinte échoue immédiatement avec [`deadline_expired`](/docs/reference/concurrency/errors/deadline_expired/) et n’admet pas le travail. Si un travail en attente expire, il n’est pas appelé et publie un achèvement en échec avec cette identité. Si un travail en cours expire, l’observateur demande son annulation ; il ne peut interrompre un code C++ arbitraire. Un achèvement réussi peut entrer en concurrence avec l’expiration. L’observation de l’expiration n’a aucune borne temps réel ; une fonction en cours après dépassement de l’échéance peut continuer à conserver des références et à produire des effets.

Une échéance déjà atteinte est refusée pendant la soumission. Le programme suivant vérifie l’identité de l’erreur sans dépendre du déclenchement d’une minuterie à un instant exact.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/MonotonicClock.hpp>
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
    vix::concurrency::WorkOptions options;
    options.deadline = vix::Deadline::at(vix::MonotonicClock::now());
    auto submitted = resource.submit(options, []
    {
        return 7;
    });
    bool expired = !submitted && submitted.error().identity() == vix::concurrency::errors::deadline_expired;
    if (!resource.shutdown())
    {
        return 2;
    }
    return vix::print(expired ? "deadline expired" : "unexpected admission") ? 0 : 3;
}
```

```console
$ vix main.cpp
deadline expired
```

Une première exécution peut afficher la progression de la compilation. `submitted` ne contient aucun handle, car l’admission a échoué.

Une échéance et une demande d’annulation sont distinctes : l’échéance est une limite temporelle, tandis que l’annulation est une demande enregistrée dans un état partagé. Aucune des deux ne rétablit l’état antérieur. Ne libérez pas une ressource capturée simplement parce que l’échéance est passée ; attendez l’état terminal du travail et, séparément, la fin des rappels.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
