## Échéances et budgets temporels partagés {#deadlines}

Une [`Deadline`](/docs/reference/standard/types/deadline/) est une limite monotone. Construisez-la avec `at(instant)`, `after(start, duration)` ou `after(duration)`. La dernière forme lit elle-même l’horloge monotone. Une durée nulle ou négative peut produire une échéance déjà atteinte. `reached(now)` vérifie une observation fournie ; `remaining(now)` retourne zéro à la limite et après. Utiliser une seule observation pour ces deux appels rend la décision cohérente.

Une échéance est une valeur, pas une minuterie. Elle ne réveille pas le travail, ne demande pas l’[annulation](/docs/standard/cancellation/) et ne crée pas d’[achèvement](/docs/standard/completion/). Le fournisseur de l’opération doit l’observer et l’appliquer.

### Transmettre un budget unique à plusieurs étapes {#deadlines--pass-one-budget-through-several-steps}

Si une tâche globale dispose de dix secondes, ne donnez pas un nouveau délai de dix secondes à chaque étape. Créez une échéance et transmettez-la à chacune. Si la première étape prend trois secondes et la deuxième quatre, les étapes suivantes héritent seulement du budget restant.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/Print.hpp>

bool do_step(vix::Deadline deadline)
{
    const auto now = vix::MonotonicClock::now();
    if (deadline.reached(now))
    {
        return false;
    }
    const auto budget = deadline.remaining(now);
    return budget.nanosecond_count() > 0;
}

bool do_work(vix::Deadline deadline)
{
    return do_step(deadline) && do_step(deadline);
}

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto deadline = vix::Deadline::try_after(start, vix::Duration::seconds(10));
    if (!deadline)
    {
        return 2;
    }
    return vix::print(do_work(*deadline)) ? 0 : 1;
}
```

```console
$ vix main.cpp
true
```

Le `true` affiché provient d’une exécution ; un retard suffisant pour atteindre l’échéance pourrait produire `false`. Cet exemple vérifie l’échéance avant chaque étape ; il n’interrompt pas une étape déjà en cours. Le résultat de `do_work` relève de la politique de cet exemple, et ne définit pas une issue universelle après dépassement. Les véritables fournisseurs précisent leur réponse à l’expiration et à l’annulation.

### Combiner les contraintes sans danger {#deadlines--combine-constraints-safely}

`try_after(start, duration)` retourne `std::nullopt` si la limite n’est pas représentable. Les formes `after` non vérifiées terminent sur dépassement. Représentez l’absence d’échéance avec `std::optional<Deadline>`. `earlier(left, right)` choisit la plus proche de deux échéances présentes ; `earliest(optional_left, optional_right)` traite aussi les contraintes absentes. Transmettre la plus proche des limites parent et enfant empêche l’enfant de prolonger le budget du parent.

La limite d’une échéance est un `MonotonicInstant`, significatif uniquement dans son contexte d’horloge. Un `WallInstant` sert aux horodatages, pas à cette limite. Les contrats exacts des fabriques et de l’arithmétique sont dans la [référence Deadline](/docs/reference/standard/types/deadline/).
