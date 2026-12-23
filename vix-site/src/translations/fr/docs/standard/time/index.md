# Temps

Vix Standard sépare un intervalle, une observation d’horloge et une limite au-delà de laquelle un travail n’est plus utile. Cela évite d’employer par erreur un horodatage système comme mesure du temps écoulé ou comme échéance.

| Besoin | Interface |
| --- | --- |
| Représenter un intervalle | [`Duration`](/docs/reference/standard/types/duration/) |
| Mesurer le temps écoulé | [`MonotonicClock`](/docs/reference/standard/types/monotonicclock/) et [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) |
| Enregistrer un horodatage | [`WallClock`](/docs/reference/standard/types/wallclock/) et [`WallInstant`](/docs/reference/standard/types/wallinstant/) |
| Borner une opération | [`Deadline`](/docs/reference/standard/types/deadline/) |
| Demander l’arrêt d’un travail | [Annulation](/docs/standard/cancellation/) |

## Durées et arithmétique

`Duration` stocke un nombre signé de nanosecondes sur 64 bits. Les fabriques nomment l’unité d’entrée : nanosecondes, microsecondes, millisecondes, secondes, minutes, heures et jours fixes de 24 heures. Zéro et les valeurs négatives sont des intervalles valides. Une conversion vers et depuis `std::chrono::nanoseconds` conserve l’unité. La représentation est finie : la mise à l’échelle d’une entrée de fabrique non représentable termine le programme. Utilisez `try_add`, `try_subtract`, `try_multiply` et `try_divide` si un dépassement arithmétique ou une division invalide est possible. Elles retournent `std::nullopt` en cas d’échec. Les opérateurs ordinaires terminent sur un résultat non représentable ; une division par zéro termine aussi. La division entière vérifiée tronque vers zéro. Une valeur `Duration` ne possède pas de stockage sur le tas.

**main.cpp**

```cpp
#include <vix/Duration.hpp>
#include <vix/Print.hpp>

int main()
{
    const auto budget = vix::Duration::seconds(10);
    const auto used = vix::Duration::milliseconds(750);
    const auto remaining = budget.try_subtract(used);
    if (!remaining)
    {
        return 1;
    }
    return vix::print(remaining->nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
9250000000
```

Il s’agit d’une arithmétique sur des intervalles, sans lecture d’horloge. Pour les observations et leur portée de validité, voir [les deux horloges](/docs/standard/time/clocks/). Pour transmettre la même limite temporelle à plusieurs fonctions, voir [échéances et budgets](/docs/standard/time/deadlines/). La [référence API temporelle](/docs/reference/standard/types/) contient les surcharges et comparaisons exactes.
