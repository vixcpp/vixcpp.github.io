# vix::WallClock

**En-tête :** `<vix/WallClock.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; le corps de `now()`, défini en ligne, est omis.

```cpp
class WallClock
{
public:
    WallClock() = delete;

    [[nodiscard]] static WallInstant now() noexcept;
};
```

Lit l’horloge système pour produire des horodatages civils.

Cette classe ne peut pas être construite. L’horloge système peut être ajustée ; ne l’utilisez pas pour faire respecter des échéances mesurées en temps écoulé.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Valeur de retour | `now()` lit `std::chrono::system_clock` et renvoie un `WallInstant`. |
| Horloge | L’horloge système peut avancer ou reculer à la suite d’un ajustement. |
| Construction | La classe ne peut pas être instanciée. |
| Utilisation | Choisissez `MonotonicClock` pour mesurer le temps écoulé et définir des échéances. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`now`](#now) | `static WallInstant now() noexcept` : lit l’horloge système et renvoie un instant civil. |

## Contrats des membres

### Now

`static WallInstant now() noexcept`

Lit l’horloge système et renvoie un instant civil.

## Exemple

```cpp
auto observed = vix::WallClock::now();
auto unix_nanoseconds = observed.unix_nanosecond_count();
```

Cette valeur reflète une observation de l’horloge système ; elle ne convient pas pour mesurer un délai écoulé. Voir [Temps et échéances](/docs/standard/time/).

## Code source

- [WallClock.hpp : déclaration publique et implémentation en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/WallClock.hpp#L79)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
