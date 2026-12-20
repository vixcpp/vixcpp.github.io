# vix::MonotonicClock

**En-tête :** `<vix/MonotonicClock.hpp>` · **Espace de noms :** `vix`

## Déclaration

Extrait de l’interface publique ; le corps de `now()`, défini en ligne, est omis.

```cpp
class MonotonicClock
{
public:
    MonotonicClock() = delete;

    [[nodiscard]] static MonotonicInstant now() noexcept;
};
```

Lit l’horloge stable de C++ pour mesurer le temps écoulé et définir des échéances.

Cette classe ne peut pas être construite. L’implémentation exige statiquement que `std::chrono::steady_clock::is_steady` soit vrai. Deux lectures consécutives peuvent être égales ; l’origine de la valeur numérique est opaque.

## Contrat

| Aspect | Comportement |
| --- | --- |
| Valeur de retour | `now()` renvoie un `MonotonicInstant` obtenu de `std::chrono::steady_clock`. |
| Horloge | L’implémentation exige une horloge stable. Des appels successifs peuvent renvoyer des instants égaux ; l’origine numérique est opaque. |
| Construction | La classe ne peut pas être instanciée. |
| Exceptions et sûreté des threads | `now()` est `noexcept` ; des appels indépendants peuvent être effectués en parallèle. |

## Interface publique

| Membre | Déclaration et comportement |
| --- | --- |
| [`now`](#now) | `static MonotonicInstant now() noexcept` : lit l’horloge stable et convertit la valeur en instant monotone. |

## Contrats des membres

### Now

`static MonotonicInstant now() noexcept`

Lit l’horloge stable et convertit la valeur en instant monotone.

## Exemple

```cpp
auto started = vix::MonotonicClock::now();

// Perform the work being measured.

auto elapsed = vix::MonotonicClock::now() - started;
```

`elapsed` est une [`vix::Duration`](/docs/reference/standard/types/duration/). Il s’agit d’une valeur mesurée, pas d’une durée garantie. Voir [Temps et échéances](/docs/standard/time/).

## Code source

- [MonotonicClock.hpp : déclaration publique et implémentation en ligne](https://github.com/vixcpp/vix/blob/1f9d541ee29ba9f6fe1ffe2585546ed8bbee46f6/standard/include/vix/MonotonicClock.hpp#L82)

## Documentation associée

- [Présentation du Standard](/docs/standard/)
- [Référence de l’API Standard](/docs/reference/standard/)
- [Concept et exemple complet](/docs/standard/time/)
