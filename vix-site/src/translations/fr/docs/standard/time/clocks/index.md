## Horloges monotone et système {#clocks}

[`MonotonicClock::now()`](/docs/reference/standard/types/monotonicclock/#now) produit un [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) à partir de l’horloge régulière de l’implémentation. Soustrayez deux observations du même domaine d’horloge pour mesurer une [`Duration`](/docs/reference/standard/types/duration/) écoulée. Deux observations successives peuvent être égales. Un instant construit par défaut vaut zéro, et non « maintenant ». Son origine n’est pas une date calendaire portable : ne le sérialisez pas comme horodatage et ne comparez pas des observations issues de contextes de processus et d’horloge sans relation.

[`WallClock::now()`](/docs/reference/standard/types/wallclock/#now) produit un [`WallInstant`](/docs/reference/standard/types/wallinstant/) en nanosecondes signées par rapport à l’époque Unix. Il se convertit vers et depuis `std::chrono::sys_time<std::chrono::nanoseconds>`. Une correction de l’horloge système peut le faire avancer ou reculer : il convient aux horodatages, mais pas aux limites de temps écoulé.

**main.cpp**

```cpp
#include <vix/MonotonicClock.hpp>
#include <vix/Print.hpp>
#include <vix/WallClock.hpp>

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto recorded_at = vix::WallClock::now();
    const auto finish = vix::MonotonicClock::now();
    const auto elapsed = finish - start;
    return vix::print(elapsed.nanosecond_count(),
                      recorded_at.unix_nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
14545 1798048081575805161
```

Les deux nombres affichés dépendent de l’exécution ; ce guide ne promet aucune valeur précise. Les deux types d’instant sont volontairement distincts. Les opérations vérifiées `try_add` et `try_subtract` sur les instants retournent `std::nullopt` si le résultat en nanosecondes signées n’est pas représentable. L’arithmétique ordinaire et une différence débordante terminent le programme. Choisissez les formes vérifiées lorsque votre application ne borne pas les entrées.

Pour une limite temporelle, utilisez une [Deadline](/docs/standard/time/#deadlines) monotone plutôt que de comparer régulièrement des horodatages système. Pour l’échange avec du code C++ ordinaire, utilisez les conversions `std::chrono` documentées pour [Duration](/docs/reference/standard/types/duration/) et [WallInstant](/docs/reference/standard/types/wallinstant/).
