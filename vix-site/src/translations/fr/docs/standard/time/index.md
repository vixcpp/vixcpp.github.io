# Temps et échéances

[`Duration`](/docs/reference/standard/types/duration/) stocke un nombre signé de nanosecondes sur 64 bits. Ce type représente un intervalle, pas un horodatage. Le nom des fabriques indique l’unité : `nanoseconds`, `microseconds`, `milliseconds`, `seconds`, `minutes`, `hours` et `days`, dont la durée est fixée à 24 heures. Une durée nulle ou négative est valide ; chaque opération décide de la signification d’un tel délai. `from_chrono(std::chrono::nanoseconds)` et `to_chrono()` échangent la même unité avec la bibliothèque standard C++.

La plage représentable est finie. `try_add`, `try_subtract`, `try_multiply` et `try_divide` retournent `std::nullopt` en cas de dépassement ou de division invalide. Les opérateurs arithmétiques ordinaires terminent le processus si le résultat ne peut pas être représenté ; la division par zéro le termine également. La division vérifiée tronque vers zéro. Utilisez les formes vérifiées lorsque l’entrée peut dépasser la plage. `Duration` est un type valeur qui ne possède pas de stockage alloué sur le tas.

## Deux domaines d’horloge

[`MonotonicClock::now()`](/docs/reference/standard/types/monotonicclock/#now) utilise l’horloge stable de l’implémentation. Sa valeur [`MonotonicInstant`](/docs/reference/standard/types/monotonicinstant/) sert à mesurer des intervalles écoulés et à établir des échéances ; un instant construit par défaut vaut zéro, pas l’heure courante. Deux observations successives peuvent être égales. Les valeurs de cette horloge ont un sens dans le même domaine d’horloge et le même contexte de processus, pas comme horodatages portables.

[`WallClock::now()`](/docs/reference/standard/types/wallclock/#now) utilise l’horloge système. [`WallInstant`](/docs/reference/standard/types/wallinstant/) stocke un nombre signé de nanosecondes relatif à l’époque Unix et peut être converti depuis ou vers `std::chrono::system_clock::time_point`. Un ajustement de l’horloge système peut le faire avancer ou reculer. Utilisez les instants d’horloge système pour les horodatages et les instants monotones pour mesurer le temps écoulé. L’arithmétique vérifiée des instants retourne une valeur facultative ; l’arithmétique non vérifiée termine le processus en cas de dépassement.

## Établir une échéance

Une [`Deadline`](/docs/reference/standard/types/deadline/) contient une borne monotone. `at(instant)` utilise une borne absolue ; `after(start, duration)` ajoute un intervalle relatif à une observation explicite. `after(duration)` lit l’horloge en interne. `try_after` retourne `std::nullopt` si la borne ne peut pas être représentée. `reached(now)` vérifie si une observation choisie se situe à la borne ou au-delà ; `remaining(now)` vaut zéro à partir de la borne. Fournir le même `now` aux deux fonctions permet une décision cohérente en plusieurs étapes. Un intervalle nul ou négatif peut créer une échéance déjà atteinte.

**main.cpp**

```cpp
#include <vix/Deadline.hpp>
#include <vix/Print.hpp>

int main()
{
    const auto start = vix::MonotonicClock::now();
    const auto deadline = vix::Deadline::after(start, vix::Duration::seconds(2));
    return vix::print(deadline.reached(start), deadline.remaining(start).nanosecond_count()) ? 0 : 1;
}
```

```console
$ vix main.cpp
false 2000000000
```

L’observation explicite rend cette sortie déterministe. Un appel à `remaining()` sans instant fourni lit l’horloge et produirait généralement une valeur plus petite. Utilisez `std::optional<Deadline>` pour une opération sans échéance. `earlier` ou `earliest` combine des contraintes en choisissant la borne la plus proche. Une échéance ne lance pas de minuterie, n’interrompt pas le code, ne demande pas d’annulation et ne produit pas d’achèvement. Le fournisseur de l’opération doit l’observer et l’appliquer ; consultez le contrat du domaine concerné pour connaître l’erreur ou l’état d’annulation qui en résulte.

## Code source

- [Duration.hpp : construction des intervalles et arithmétique vérifiée](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Duration.hpp)
- [MonotonicClock.hpp : horloge stable](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicClock.hpp)
- [MonotonicInstant.hpp : valeur d’instant monotone](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicInstant.hpp)
- [WallClock.hpp : horloge système](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallClock.hpp)
- [WallInstant.hpp : valeur d’instant calendaire](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallInstant.hpp)
- [Deadline.hpp : bornes monotones](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/Deadline.hpp)

## Documentation associée

- [API `Duration`](/docs/reference/standard/types/duration/)
- [API `Deadline`](/docs/reference/standard/types/deadline/)
- [Achèvement et annulation](/docs/standard/completion-cancellation/)
- [Domaine Files](/docs/domains/files/)
