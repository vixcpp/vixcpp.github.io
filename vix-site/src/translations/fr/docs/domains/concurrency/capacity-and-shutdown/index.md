# Capacité et arrêt

[`ExecutionResource::Options`](/docs/reference/concurrency/types/executionresource-options/) fixe `max_concurrency` travailleurs et `max_pending` places supplémentaires pour les travaux acceptés. Les valeurs par défaut sont un et zéro. Zéro travailleur, un dépassement arithmétique ou une taille que l’implémentation ne prend pas en charge produisent [`invalid_configuration`](/docs/reference/concurrency/errors/invalid_configuration/). Une ressource native crée aussi un observateur d’échéances privé : le nombre de travailleurs n’est donc pas le nombre total de threads. La capacité limite le travail accepté et les obligations de notification, pas la mémoire consommée par le code utilisateur. Il n’y a ni admission bloquante ni file de contre-pression automatique. Une ressource pleine retourne [`capacity_exhausted`](/docs/reference/concurrency/errors/capacity_exhausted/) ; l’appelant décide s’il doit réessayer, quand et comment.

Ce programme occupe l’unique travailleur, ce qui entraîne le refus déterministe de la seconde soumission.

**main.cpp**

```cpp
#include <latch>
#include <vix/Print.hpp>
#include <vix/concurrency.hpp>

int main()
{
    using vix::concurrency::ExecutionResource;
    std::latch started(1);
    std::latch release(1);
    auto created = ExecutionResource::create({1, 0});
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
    auto second = resource.submit([]
    {
    });
    bool full = !second && second.error().identity() == vix::concurrency::errors::capacity_exhausted;
    release.count_down();
    auto completion = first.value().take_completion();
    if (!completion || !resource.shutdown())
    {
        return 3;
    }
    return vix::print(full ? "capacity exhausted" : "unexpected admission") ? 0 : 4;
}
```

```console
$ vix main.cpp
capacity exhausted
```

La compilation initiale peut ajouter des lignes de progression. Il s’agit d’une erreur d’admission, pas de l’échec d’un travail achevé. Une entrée terminale peut encore occuper brièvement une place avant son retrait par un travailleur ; `ready()` ne garantit donc pas qu’une place soit immédiatement libre.

## Limite de l’arrêt

`shutdown()` ferme l’admission, attend la validation des soumissions acceptées en cours, demande l’annulation du travail accepté, empêche si possible le démarrage du travail en attente, termine les notifications et attend la fin des threads de la ressource. Plusieurs appelants externes peuvent invoquer l’arrêt simultanément et converger vers le même état sans activité. Une fonction en cours ou un rappel d’annulation qui ne se termine pas peut bloquer l’arrêt indéfiniment. Aucun thread n’est arrêté de force. Après un arrêt réussi, les handles existants restent utilisables pour observer leur état terminal.

`is_shutdown()` signale seulement la fermeture de l’admission ou une ressource déplacée. Il n’attend ni le travail ni les rappels. Une soumission après fermeture retourne [`resource_shutting_down`](/docs/reference/concurrency/errors/resource_shutting_down/). Appeler l’arrêt depuis un travailleur de la ressource, un rappel d’annulation ou un rappel de notification retourne une erreur précise ; un arrêt récursif sur le thread propriétaire est aussi refusé. Détruire une ressource active dans un tel contexte est fatal, car le destructeur ne peut pas retourner d’erreur. Conservez un propriétaire externe chargé d’appeler et de vérifier `shutdown()`.

## Ce que préserve l’arrêt

L’arrêt ne supprime pas un résultat terminal et n’invalide pas un handle existant. Il refuse les nouvelles admissions après fermeture. Avant de signaler sa réussite, il attend les soumissions acceptées encore en validation, les fonctions en cours, les entrées en attente, les notifications et l’observateur privé. Le travail en attente est annulé si l’arrêt l’atteint avant son exécution ; le travail en cours reçoit une demande d’annulation et reste maître de son résultat final. Les rappels de notification déjà enregistrés pour du travail accepté font partie de cette attente. Un enregistrement sur un travail existant en attente ou en cours peut encore être admis après le début de la fermeture ; l’arrêt attend aussi cette obligation.

L’arrêt est synchrone. Il ne peut pas forcer un appel système bloqué ou une boucle infinie dans le code applicatif à se terminer, et ne garantit aucune durée d’achèvement bornée. Organisez la propriété externe de façon que la ressource survive à chaque travail et rappel, puis appelez `shutdown()` depuis un thread qui n’est pas l’un de ses travailleurs. Le destructeur appelle l’arrêt si nécessaire ; utilisez l’arrêt explicite lorsque sa valeur de retour importe. Un `CancellationToken` conservé volontairement par l’application peut accepter un rappel appartenant à l’application après l’arrêt de la ressource. Ce rappel suit les règles d’annulation de Standard et ne fait pas partie des notifications possédées par la ressource.

Une demande d’arrêt peut entrer en concurrence avec l’échéance d’un travail en attente ; son achèvement final peut donc être une annulation ou un échec dû à l’échéance. Ne supposez pas que l’arrêt modifie un résultat déjà terminal.

## Code source

- [ExecutionResource.hpp : déclarations publiques et mécanisme de soumission en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/include/vix/concurrency/ExecutionResource.hpp)
- [ExecutionResource.cpp : implémentation des travailleurs, échéances, notifications et de l’arrêt](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/domains/concurrency/src/ExecutionResource.cpp)

## Documentation associée

- [Présentation de Concurrency](/docs/domains/concurrency/)
- [Référence API de Concurrency](/docs/reference/concurrency/)
- [Achèvement et annulation dans Standard](/docs/standard/completion-cancellation/)
- [Temps et échéances dans Standard](/docs/standard/time/)
- [Plateformes prises en charge](/docs/domains/concurrency/platform-support/)
